"""주소(라우터)들이 함께 쓰는 "주입할 것"들. (의존성 주입)

FastAPI 의 Depends(...) 에 넣는 함수입니다. 주소는 "무엇이 필요한지"만 적고,
실제로 무엇을 줄지는 여기서 정합니다. 그래서 테스트에서는 가짜로 바꿔 끼울 수 있습니다.

  DB  → repo.get_repo
  챗봇이 AI 에게 묻는 함수 → get_chat_ask

앞으로 주소들이 함께 쓸 것이 생기면 여기에 함수를 더합니다.
"""

from services.chat import ask_gemini


def get_chat_ask():
    """챗봇이 AI 에게 묻는 함수. 테스트에서는 가짜 함수로 바꿔 끼워 진짜 Gemini 를 부르지 않습니다."""
    return ask_gemini
