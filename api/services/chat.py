"""제주위키 챗봇. → POST /wiki/chat

DB 의 위키 문서를 통째로 AI(Gemini)에게 건네고 "이 문서에 있는 것만으로 답하라"고 시킵니다.
문서가 20개 남짓이라 검색해서 고르는 것보다 다 보여 주는 편이 단순하고 정확합니다.
AI 가 근거로 댄 문서는 그대로 믿지 않고, DB 에 있는 문서만 남깁니다. (지어낸 장소를 버림)
"""

import json
import re

from config import settings

# AI 를 한 번 기다리는 최대 시간(밀리초). 없으면 AI 가 멈췄을 때 끝없이 기다립니다.
AI_TIMEOUT_MS = 20_000
MAX_HISTORY = 6        # 앞선 대화는 최근 몇 개만 보냅니다 (길수록 느리고 비쌉니다)
MAX_ANSWER = 600

# AI 의 역할과 규칙. 말투나 답 길이를 바꾸고 싶으면 여기를 고칩니다.
SYSTEM_PROMPT = """너는 제주 여행 위키 '제주위키'의 안내 챗봇이다.
규칙:
- 아래 [위키 문서]에 적힌 내용만으로 답한다. 문서에 없는 장소·가게·가격·시간을 지어내지 않는다.
- 문서로 답할 수 없는 질문이면 "제주위키 문서에는 아직 그 내용이 없어요."라고 말하고, 비슷한 문서가 있으면 권한다.
- 장소를 추천할 때는 문서의 분류·지역·실내 여부·태그를 근거로 고른다. (비 오는 날 → 실내)
- 제주와 상관없는 질문에는 제주 여행 질문을 해 달라고 정중히 말한다.
- 한국어 존댓말로 3~5문장, 300자 안팎으로 답한다.
- 답은 JSON 하나로만 낸다: {"answer": "답", "sources": ["wiki:슬러그" 또는 "topic:슬러그", ...]}
- sources 에는 답에서 실제로 쓴 문서의 [ ] 안 이름만 넣는다. 없으면 빈 목록."""


class ChatNotReady(Exception):
    """서버에 GEMINI_API_KEY 가 없어 챗봇을 쓸 수 없음 → 503"""


class ChatFailed(Exception):
    """AI 호출 실패 · 시간 초과 · 이상한 답 → 502"""


def build_context(docs: list[dict], topics: list[dict]) -> str:
    """위키 문서를 AI 가 읽기 쉬운 글로 바꿉니다. 각 문서 앞의 [wiki:slug] 가 근거를 가리키는 이름입니다."""
    blocks = []
    for doc in docs:
        place = f"{doc['category']} · {doc['area']} · {'실내' if doc.get('indoor') else '야외'}"
        lines = [f"[wiki:{doc['slug']}] {doc['title']} — {place}", f"한 줄 소개: {doc.get('one_liner', '')}"]
        if doc.get("tags"):
            lines.append("태그: " + ", ".join(doc["tags"]))
        lines += [f"{s['heading']}: {s['body']}" for s in doc.get("sections") or []]
        blocks.append("\n".join(lines))
    for topic in topics:
        lines = [f"[topic:{topic['slug']}] {topic['title']} (주제 문서)", f"한 줄 소개: {topic.get('one_liner', '')}"]
        lines += [f"{s['heading']}: {s['body']}" for s in topic.get("sections") or []]
        blocks.append("\n".join(lines))
    return "\n\n".join(blocks)


def parse_answer(text: str, docs: list[dict], topics: list[dict]) -> dict:
    """AI 답(JSON)을 검사합니다. 근거 문서는 DB 에 있는 것만, 같은 것은 한 번만 남깁니다."""
    match = re.search(r"\{.*\}", text or "", re.DOTALL)   # ```json 같은 장식이 붙어 와도 되게
    try:
        data = json.loads(match.group(0)) if match else None
    except json.JSONDecodeError:
        data = None
    if match is None and (text or "").strip() and not text.lstrip().startswith("{"):
        # 가벼운 모델은 JSON 을 시켜도 가끔 그냥 글로 답합니다. 글은 답으로 쓰고 근거는 비웁니다.
        data = {"answer": text, "sources": []}
    answer = str((data or {}).get("answer") or "").strip()
    if not answer:
        raise ChatFailed("AI 답에 answer 가 없습니다.")

    known = {f"wiki:{d['slug']}": ("wiki", d) for d in docs} | {f"topic:{t['slug']}": ("topic", t) for t in topics}
    sources, seen = [], set()
    for ref in (data.get("sources") or [])[:5]:
        if not isinstance(ref, str) or ref not in known or ref in seen:
            continue
        seen.add(ref)
        kind, item = known[ref]
        sources.append({"kind": kind, "slug": item["slug"], "title": item["title"]})
    return {"answer": answer[:MAX_ANSWER], "sources": sources}


def ask_gemini(system: str, turns: list[dict]) -> str:
    """Gemini 에게 묻고 글(JSON)을 받아 옵니다. turns 는 [{role: user|model, text}] — 마지막이 이번 질문."""
    if not settings.gemini_api_key:
        raise ChatNotReady("GEMINI_API_KEY 가 없습니다.")
    from google import genai   # 테스트에서는 이 함수를 가짜로 바꾸므로 여기서 불러옵니다
    from google.genai import types

    client = genai.Client(api_key=settings.gemini_api_key, http_options=types.HttpOptions(timeout=AI_TIMEOUT_MS))
    config = types.GenerateContentConfig(
        system_instruction=system,
        response_mime_type="application/json",   # JSON 으로만 답하게 합니다
        temperature=0.3,
        # 깊이 생각하는 정도를 낮춰 빨리 답하게 합니다. (배포 서버 함수에는 응답 시간 제한이 있습니다)
        thinking_config=types.ThinkingConfig(thinking_level="low"),
    )
    contents = [types.Content(role=t["role"], parts=[types.Part(text=t["text"])]) for t in turns]
    response = client.models.generate_content(model=settings.gemini_model, contents=contents, config=config)
    return response.text or ""


def answer_question(repo, message: str, history: list[dict], ask=ask_gemini) -> dict:
    """질문 하나에 답합니다. → {answer, sources}

    ask 는 "AI 에게 묻는 함수"입니다. 기본은 ask_gemini 이고, 테스트에서는 가짜로 바꿔 끼웁니다.
    """
    docs, topics = repo.list_wiki_docs_full(), repo.list_topics_full()
    system = f"{SYSTEM_PROMPT}\n\n[위키 문서]\n{build_context(docs, topics)}"
    # 챗봇의 앞선 답도 JSON 모양으로 보여 줍니다. 글로만 보여 주면 AI 가 그걸 따라 이번에도 글로 답합니다.
    turns = [
        {"role": h["role"], "text": json.dumps({"answer": h["text"], "sources": []}, ensure_ascii=False)
         if h["role"] == "model" else h["text"]}
        for h in history[-MAX_HISTORY:]
    ]
    turns.append({"role": "user", "text": message})
    try:
        text = ask(system, turns)
    except (ChatNotReady, ChatFailed):
        raise
    except Exception as error:   # 네트워크 · 키 오류 · 시간 초과 등 AI 쪽 문제는 모두 502 로 묶습니다
        raise ChatFailed(str(error)) from error
    return parse_answer(text, docs, topics)
