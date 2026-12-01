"""제주위키 주소. docs/api.md "제주위키" 의 약속을 지키는지 확인합니다."""

from pathlib import Path

from repo import clean_search_word
from tools.make_seed_wiki import ROOT, build_sql, sql_text


def test_wiki_meta(client):
    meta = client.get("/wiki/meta").json()
    assert meta["categories"][-1] == "유적"
    assert meta["areas"] == ["동부", "서부", "남부", "북부"]


def test_wiki_list_is_summary_in_number_order(client):
    body = client.get("/wiki").json()
    assert body["total"] == 4
    assert [d["no"] for d in body["items"]] == [1, 2, 3, 4]
    # 목록에는 본문(단락·인포박스·각주)을 싣지 않습니다
    assert not {"sections", "infobox", "sources"} & set(body["items"][0])


def test_wiki_filters_and_search(client):
    assert [d["slug"] for d in client.get("/wiki", params={"category": "오름", "area": "서부"}).json()["items"]] == ["saebyeol-oreum"]
    # 태그와 똑같은 검색어
    assert [d["slug"] for d in client.get("/wiki", params={"q": "억새"}).json()["items"]] == ["saebyeol-oreum"]
    # 이름 일부
    assert client.get("/wiki", params={"q": "성산"}).json()["total"] == 1
    empty = client.get("/wiki", params={"q": "없는장소"}).json()
    assert empty == {"items": [], "total": 0}


def test_wiki_search_word_cannot_inject_filters(client):
    # 필터 문법 기호가 섞여도 지워진 뒤 검색됩니다 (or 조건을 끼워 넣지 못함)
    assert clean_search_word("성산,category.eq.숲)") == "성산categoryeq숲"
    assert clean_search_word("  억새*{} ") == "억새"
    assert client.get("/wiki", params={"q": "x" * 51}).status_code == 422


def test_wiki_detail_and_404(client):
    doc = client.get("/wiki/manjanggul").json()
    assert doc["title"] == "만장굴"
    assert doc["sections"][0]["id"] == "overview"
    assert doc["image_credit"]
    missing = client.get("/wiki/nope")
    assert missing.status_code == 404
    assert missing.json()["detail"] == "문서를 찾을 수 없습니다."


def test_wiki_meta_is_not_taken_as_slug(client):
    # /wiki/meta 가 문서 이름 "meta" 로 잡히면 404 가 납니다
    assert client.get("/wiki/meta").status_code == 200


def test_topics_list_and_detail(client):
    assert [t["slug"] for t in client.get("/topics").json()["items"]] == ["food", "history"]
    food = client.get("/topics/food").json()
    assert food["related"] == ["manjanggul"]
    assert client.get("/topics/shopping").status_code == 404


# ---------------------------------------------------------------- 임시 데이터 SQL

def test_sql_text_escapes_quotes():
    assert sql_text("제주's") == "'제주''s'"
    assert sql_text(None) == "null"


def test_seed_file_is_up_to_date_with_web_json():
    """웹 JSON 을 고치고 도구를 안 돌리면 실패합니다: python -m tools.make_seed_wiki"""
    import json

    lib = ROOT / "web" / "src" / "lib"
    docs = json.loads((lib / "sample-wiki.json").read_text(encoding="utf-8"))
    topics = json.loads((lib / "sample-topics.json").read_text(encoding="utf-8"))
    seed = Path(ROOT / "supabase" / "seed_wiki.sql").read_text(encoding="utf-8")
    assert seed == build_sql(docs, topics)
