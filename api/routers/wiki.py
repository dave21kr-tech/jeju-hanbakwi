"""제주위키 주소: 선택지, 명소 문서 목록·상세, 주제 문서 목록·상세. 누구나 볼 수 있습니다.

주소 파일은 받아서 넘기고 돌려주기만 합니다. 검색·거르기는 repo.py 가 DB 에 묻습니다.
"""

from fastapi import APIRouter, Depends, HTTPException, Query

from constants import WIKI_AREAS, WIKI_CATEGORIES
from repo import get_repo
from schemas import Topic, TopicList, WikiDoc, WikiDocList, WikiMeta

router = APIRouter(tags=["제주위키"])


# /wiki/meta 를 /wiki/{slug} 보다 먼저 적어야 "meta" 가 문서 이름으로 잡히지 않습니다.
@router.get("/wiki/meta", response_model=WikiMeta)
def wiki_meta():
    return {"categories": WIKI_CATEGORIES, "areas": WIKI_AREAS}


@router.get("/wiki", response_model=WikiDocList)
def list_wiki_docs(
    q: str | None = Query(default=None, max_length=50),
    category: str | None = None,
    area: str | None = None,
    repo=Depends(get_repo),
):
    items, total = repo.list_wiki_docs(q=q, category=category, area=area)
    return {"items": items, "total": total}


@router.get("/wiki/{slug}", response_model=WikiDoc)
def get_wiki_doc(slug: str, repo=Depends(get_repo)):
    doc = repo.get_wiki_doc(slug)
    if doc is None:
        raise HTTPException(status_code=404, detail="문서를 찾을 수 없습니다.")
    return doc


@router.get("/topics", response_model=TopicList)
def list_topics(repo=Depends(get_repo)):
    return {"items": repo.list_topics()}


@router.get("/topics/{slug}", response_model=Topic)
def get_topic(slug: str, repo=Depends(get_repo)):
    topic = repo.get_topic(slug)
    if topic is None:
        raise HTTPException(status_code=404, detail="주제를 찾을 수 없습니다.")
    return topic
