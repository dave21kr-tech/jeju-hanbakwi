"""제주위키 챗봇 주소. 누구나 쓸 수 있습니다.

주소 파일은 받아서 넘기고 돌려주기만 합니다. 프롬프트와 AI 호출은 services/chat.py 가 합니다.
"""

from fastapi import APIRouter, Depends, HTTPException

from deps import get_chat_ask
from repo import get_repo
from schemas import ChatAnswer, ChatRequest
from services.chat import ChatFailed, ChatNotReady, answer_question

router = APIRouter(tags=["제주위키"])


@router.post("/wiki/chat", response_model=ChatAnswer)
def chat(body: ChatRequest, repo=Depends(get_repo), ask=Depends(get_chat_ask)):
    try:
        return answer_question(repo, body.message, [t.model_dump() for t in body.history], ask=ask)
    except ChatNotReady:
        raise HTTPException(status_code=503, detail="챗봇이 아직 준비되지 않았습니다.")
    except ChatFailed:
        raise HTTPException(status_code=502, detail="AI 가 답하지 못했습니다. 잠시 뒤 다시 물어봐 주세요.")
