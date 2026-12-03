"""테스트용 가짜 위키 DB. repo.SupabaseRepo 의 위키 함수(list_wiki_docs · get_wiki_doc · list_topics · get_topic)를 흉내 냅니다."""

from repo import clean_search_word


def make_doc(no: int, slug: str, title: str, category: str, area: str, tags: list[str]) -> dict:
    """필드는 schemas.WikiDoc 과 같습니다."""
    return {
        "slug": slug,
        "no": no,
        "title": title,
        "category": category,
        "area": area,
        "indoor": False,
        "lat": 33.4,
        "lng": 126.5,
        "image_url": f"/photos/{slug}.jpg",
        "image_credit": "저작자 · CC0",
        "image_source_url": "https://commons.wikimedia.org/wiki/File:Example.jpg",
        "one_liner": f"{title} 한 줄 소개입니다.",
        "tags": tags,
        "infobox": [{"label": "주소", "value": "제주"}],
        "sections": [{"id": "overview", "heading": "개요", "body": f"{title} 개요입니다."}],
        "sources": ["임시 데이터"],
        "updated_at": "2026-12-01",
    }


WIKI_DOCS = [
    make_doc(1, "seongsan-ilchulbong", "성산일출봉", "오름", "동부", ["바다", "해돋이"]),
    make_doc(2, "manjanggul", "만장굴", "동굴", "동부", ["실내"]),
    make_doc(3, "hyeopjae-beach", "협재해수욕장", "해변", "서부", ["바다", "노을"]),
    make_doc(4, "saebyeol-oreum", "새별오름", "오름", "서부", ["억새"]),
]

TOPICS = [
    {"slug": "food", "title": "음식", "one_liner": "제주의 맛", "sections": [{"id": "pork", "heading": "흑돼지", "body": "구이"}],
     "sources": ["임시 데이터"], "related": ["manjanggul"], "updated_at": "2026-12-01"},
    {"slug": "history", "title": "역사", "one_liner": "섬의 시간", "sections": [], "sources": [], "related": [],
     "updated_at": "2026-12-01"},
]

SUMMARY_KEYS = ["slug", "no", "title", "category", "area", "indoor", "lat", "lng", "image_url", "image_credit",
                "image_source_url", "one_liner", "tags", "updated_at"]


class FakeWikiMixin:
    """repo.SupabaseRepo 의 위키 함수와 같은 규칙: 검색어는 이름·한 줄 소개 포함 또는 태그 일치"""

    def list_wiki_docs(self, q=None, category=None, area=None):
        word = clean_search_word(q) if q else ""
        found = [
            d for d in sorted(WIKI_DOCS, key=lambda d: d["no"])
            if (not word or word in d["title"] or word in d["one_liner"] or word in d["tags"])
            and (not category or d["category"] == category)
            and (not area or d["area"] == area)
        ]
        return [{k: d[k] for k in SUMMARY_KEYS} for d in found], len(found)

    def get_wiki_doc(self, slug):
        return next((d for d in WIKI_DOCS if d["slug"] == slug), None)

    def list_topics(self):
        return [{k: t[k] for k in ("slug", "title", "one_liner")} for t in TOPICS]

    def get_topic(self, slug):
        return next((t for t in TOPICS if t["slug"] == slug), None)

    def list_wiki_docs_full(self):
        return sorted(WIKI_DOCS, key=lambda d: d["no"])

    def list_topics_full(self):
        return TOPICS
