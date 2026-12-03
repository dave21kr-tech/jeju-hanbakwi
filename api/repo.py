"""DB(Supabase)에 묻고 답을 받아 오는 곳. (저장소 패턴)

서버의 다른 파일은 DB 를 직접 만지지 않고 여기 있는 함수만 부릅니다.
=> DB 가 바뀌어도 이 파일만 고치면 되고, 테스트에서는 가짜(tests/fakes.py)로 바꿔 끼울 수 있습니다.

다른 파일이 기대하는 함수는 아래가 전부입니다. 가짜 DB 도 이 이름과 모양만 맞추면 됩니다.
  list_spots(page, size) → (목록, 전체 개수)
  get_spot(spot_id) → 한 곳 또는 None
  list_wiki_docs(q, category, area) → (목록, 전체 개수)      # 제주위키
  get_wiki_doc(slug) → 문서 하나 또는 None
  list_topics() → 목록 / get_topic(slug) → 주제 하나 또는 None
  list_wiki_docs_full() / list_topics_full() → 본문까지 담은 전체 목록 (챗봇용)
"""

import re
from functools import lru_cache

from supabase import Client, create_client

from config import settings


@lru_cache
def get_client() -> Client:
    """Supabase 연결은 한 번만 만들어 계속 씁니다."""
    if not settings.supabase_url or not settings.supabase_service_role_key:
        raise RuntimeError("api/.env 에 SUPABASE_URL 과 SUPABASE_SERVICE_ROLE_KEY 를 넣어 주세요.")
    return create_client(settings.supabase_url, settings.supabase_service_role_key)


class SupabaseRepo:
    def __init__(self, client: Client):
        self.db = client

    # ---------- 관광지 ----------
    def list_spots(self, page=1, size=20):
        """관광지를 id 순서로 쪽을 나눠 돌려줍니다. → (목록, 전체 개수)"""
        query = self.db.table("spots").select("*", count="exact")
        start = (page - 1) * size
        result = query.order("id").range(start, start + size - 1).execute()
        return result.data, result.count or 0

    def get_spot(self, spot_id: int):
        result = self.db.table("spots").select("*").eq("id", spot_id).limit(1).execute()
        return result.data[0] if result.data else None

    # ---------- 제주위키: 명소 문서 ----------
    def list_wiki_docs(self, q=None, category=None, area=None):
        """조건에 맞는 명소 문서를 번호 순으로 돌려줍니다. 목록에는 본문(단락·인포박스)을 빼고 가져옵니다. → (목록, 전체 개수)"""
        query = self.db.table("wiki_docs").select(WIKI_SUMMARY_COLUMNS, count="exact")
        word = clean_search_word(q) if q else ""
        if word:
            # 이름이나 한 줄 소개에 들어 있거나(* 는 "아무 글자"), 태그 중에 똑같은 것이 있으면
            query = query.or_(f"title.ilike.*{word}*,one_liner.ilike.*{word}*,tags.cs.{{{word}}}")
        if category:
            query = query.eq("category", category)
        if area:
            query = query.eq("area", area)
        result = query.order("no").execute()
        return result.data, result.count or 0

    def get_wiki_doc(self, slug: str):
        result = self.db.table("wiki_docs").select("*").eq("slug", slug).limit(1).execute()
        return result.data[0] if result.data else None

    # ---------- 제주위키: 주제 문서 ----------
    def list_topics(self):
        return self.db.table("wiki_topics").select("slug,title,one_liner").order("sort").execute().data

    def get_topic(self, slug: str):
        result = self.db.table("wiki_topics").select("*").eq("slug", slug).limit(1).execute()
        return result.data[0] if result.data else None

    # ---------- 챗봇: AI 에게 건넬 위키 전체 ----------
    def list_wiki_docs_full(self):
        """명소 문서를 본문(단락)까지 모두 돌려줍니다. 문서가 20개 남짓이라 한 번에 읽어도 됩니다."""
        columns = "slug,title,category,area,indoor,one_liner,tags,sections"
        return self.db.table("wiki_docs").select(columns).order("no").execute().data

    def list_topics_full(self):
        return self.db.table("wiki_topics").select("slug,title,one_liner,sections").order("sort").execute().data


# 목록 카드에 필요한 칸만 (docs/api.md 의 WikiDocSummary)
WIKI_SUMMARY_COLUMNS = (
    "slug,no,title,category,area,indoor,lat,lng,image_url,image_credit,image_source_url,one_liner,tags,updated_at"
)


def clean_search_word(q: str) -> str:
    """검색어에서 필터 문법에 쓰이는 기호(, ( ) * { } 등)를 지웁니다. 검색어로 필터를 조작하지 못하게 합니다."""
    return re.sub(r"[^0-9A-Za-z가-힣ㄱ-ㅎ·\- ]", "", q).strip()[:30]


def get_repo() -> SupabaseRepo:
    return SupabaseRepo(get_client())
