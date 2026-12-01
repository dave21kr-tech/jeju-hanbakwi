"""주고받는 자료의 모양. docs/api.md 와 같아야 합니다."""

from pydantic import BaseModel, Field


class Spot(BaseModel):
    id: int
    title: str
    category: str
    area: str
    address: str = ""
    lat: float | None = None
    lng: float | None = None
    image_url: str | None = None
    image_credit: str | None = None       # 사진 출처 표시 (저작자 · 라이선스)
    image_source_url: str | None = None   # 사진 원본 설명 쪽 주소
    overview: str = ""
    one_liner: str = ""
    theme_tags: list[str] = []
    indoor: bool = False


class SpotList(BaseModel):
    items: list[Spot]
    total: int
    page: int
    size: int


class Meta(BaseModel):
    themes: list[str]
    areas: list[str]
    categories: list[str]


# ---------- 제주위키 (my-jeju) — docs/api.md "제주위키" ----------

class InfoRow(BaseModel):
    label: str
    value: str


class WikiSection(BaseModel):
    id: str
    heading: str
    body: str


class WikiDocSummary(BaseModel):
    """목록 카드에 쓰는 짧은 모양"""
    slug: str
    no: int
    title: str
    category: str
    area: str
    indoor: bool = False
    lat: float | None = None
    lng: float | None = None
    image_url: str | None = None
    image_credit: str | None = None
    image_source_url: str | None = None
    one_liner: str = ""
    tags: list[str] = []
    updated_at: str


class WikiDoc(WikiDocSummary):
    infobox: list[InfoRow] = []
    sections: list[WikiSection] = []
    sources: list[str] = []


class WikiDocList(BaseModel):
    items: list[WikiDocSummary]
    total: int


class WikiMeta(BaseModel):
    categories: list[str]
    areas: list[str]


class TopicSummary(BaseModel):
    slug: str
    title: str
    one_liner: str = ""


class Topic(TopicSummary):
    sections: list[WikiSection] = []
    sources: list[str] = []
    related: list[str] = []
    updated_at: str


class TopicList(BaseModel):
    items: list[TopicSummary]
