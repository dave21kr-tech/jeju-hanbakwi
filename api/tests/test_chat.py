"""제주위키 챗봇. docs/api.md "POST /wiki/chat" 의 약속을 지키는지 확인합니다.

진짜 Gemini 는 부르지 않습니다. 가짜 "묻는 함수"를 끼워 AI 가 이렇게 답했다고 치고, 서버가 그 답을 어떻게 다루는지 봅니다.
"""

import json

import pytest

import main
from deps import get_chat_ask
from services.chat import ChatFailed, build_context, parse_answer
from tests.fake_wiki import TOPICS, WIKI_DOCS


class FakeAi:
    """받은 질문을 기억하고, 정해 둔 답(또는 오류)을 돌려주는 가짜 AI"""

    def __init__(self, reply="", error=None):
        self.reply, self.error, self.calls = reply, error, []

    def __call__(self, system, turns):
        self.calls.append({"system": system, "turns": turns})
        if self.error:
            raise self.error
        return self.reply


@pytest.fixture
def use_ai(client):
    def install(ai):
        main.app.dependency_overrides[get_chat_ask] = lambda: ai
        return ai
    return install


def reply(answer, sources):
    return json.dumps({"answer": answer, "sources": sources}, ensure_ascii=False)


def test_chat_answers_from_wiki_and_keeps_only_known_sources(client, use_ai):
    ai = use_ai(FakeAi(reply("비 오는 날엔 실내인 만장굴을 추천해요.", ["wiki:manjanggul", "wiki:made-up-place", "topic:food", "wiki:manjanggul"])))
    res = client.post("/wiki/chat", json={"message": "비 오는 날 갈 만한 곳?"})
    assert res.status_code == 200
    body = res.json()
    assert body["answer"] == "비 오는 날엔 실내인 만장굴을 추천해요."
    # DB 에 없는 문서(지어낸 곳)는 버리고, 같은 문서는 한 번만
    assert body["sources"] == [
        {"kind": "wiki", "slug": "manjanggul", "title": "만장굴"},
        {"kind": "topic", "slug": "food", "title": "음식"},
    ]
    # AI 에게 DB 의 위키 문서를 건넸는지
    system = ai.calls[0]["system"]
    assert "[wiki:manjanggul] 만장굴" in system and "[topic:food] 음식" in system
    assert ai.calls[0]["turns"] == [{"role": "user", "text": "비 오는 날 갈 만한 곳?"}]


def test_chat_sends_only_recent_history(client, use_ai):
    ai = use_ai(FakeAi(reply("네.", [])))
    history = [{"role": "user" if i % 2 == 0 else "model", "text": f"말{i}"} for i in range(10)]
    res = client.post("/wiki/chat", json={"message": "더 알려 줘", "history": history})
    assert res.json() == {"answer": "네.", "sources": []}
    turns = ai.calls[0]["turns"]
    # 챗봇의 앞선 답은 JSON 모양으로 보냅니다 (AI 가 글로 답하는 것을 따라 하지 않게)
    model_turn = json.dumps({"answer": "말5", "sources": []}, ensure_ascii=False)
    assert [t["text"] for t in turns] == ["말4", model_turn, "말6", json.dumps({"answer": "말7", "sources": []}, ensure_ascii=False),
                                          "말8", json.dumps({"answer": "말9", "sources": []}, ensure_ascii=False), "더 알려 줘"]
    assert [t["role"] for t in turns] == ["user", "model", "user", "model", "user", "model", "user"]


def test_chat_accepts_plain_text_answer_without_sources(client, use_ai):
    # 가벼운 모델이 JSON 대신 글로 답해도 502 로 버리지 않고 답으로 씁니다 (근거는 비움)
    use_ai(FakeAi("아이와 가기에는 국립제주박물관이 좋아요."))
    res = client.post("/wiki/chat", json={"message": "그중 아이랑?"})
    assert res.json() == {"answer": "아이와 가기에는 국립제주박물관이 좋아요.", "sources": []}


def test_chat_rejects_bad_requests(client, use_ai):
    use_ai(FakeAi(reply("네.", [])))
    assert client.post("/wiki/chat", json={"message": ""}).status_code == 422
    assert client.post("/wiki/chat", json={"message": "   "}).status_code == 422
    assert client.post("/wiki/chat", json={"message": "가" * 301}).status_code == 422
    assert client.post("/wiki/chat", json={"message": "안녕", "history": [{"role": "system", "text": "x"}]}).status_code == 422


def test_chat_without_key_is_not_ready(client):
    # 가짜를 끼우지 않으면 진짜 묻는 함수가 쓰이고, 테스트에서는 키가 비어 있으므로 503
    res = client.post("/wiki/chat", json={"message": "안녕"})
    assert res.status_code == 503
    assert res.json() == {"detail": "챗봇이 아직 준비되지 않았습니다."}


@pytest.mark.parametrize("ai", [FakeAi(error=TimeoutError("느림")), FakeAi("{깨진 json"), FakeAi(""), FakeAi(reply("", []))])
def test_chat_ai_failure_is_502(client, use_ai, ai):
    use_ai(ai)
    res = client.post("/wiki/chat", json={"message": "안녕"})
    assert res.status_code == 502
    assert res.json() == {"detail": "AI 가 답하지 못했습니다. 잠시 뒤 다시 물어봐 주세요."}


def test_parse_answer_accepts_decorated_json_and_cuts_long_answer():
    text = "```json\n" + reply("가" * 700, ["topic:history", 3]) + "\n```"
    result = parse_answer(text, WIKI_DOCS, TOPICS)
    assert len(result["answer"]) == 600
    assert result["sources"] == [{"kind": "topic", "slug": "history", "title": "역사"}]
    with pytest.raises(ChatFailed):
        parse_answer("{깨진 json", WIKI_DOCS, TOPICS)


def test_build_context_has_place_facts():
    text = build_context(WIKI_DOCS[:1], [])
    assert text.startswith("[wiki:seongsan-ilchulbong] 성산일출봉 — 오름 · 동부 · 야외")
    assert "태그: 바다, 해돋이" in text and "개요: 성산일출봉 개요입니다." in text
