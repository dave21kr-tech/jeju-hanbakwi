"""환경변수(.env)를 한 곳에서 읽습니다.

비밀 값은 코드에 적지 않고 api/.env 파일에 둡니다. (.env 는 git 에 올라가지 않습니다)
처음에는 .env.example 을 .env 로 복사해서 값을 채우세요.
"""

import os
from pathlib import Path

from dotenv import load_dotenv

# 어디서 실행하든 api/.env 를 읽도록 이 파일 위치를 기준으로 찾습니다.
load_dotenv(Path(__file__).parent / ".env")


def _env(name: str, default: str = "") -> str:
    return os.getenv(name, default).strip()


class Settings:
    # Supabase (DB)
    supabase_url = _env("SUPABASE_URL").rstrip("/")
    supabase_service_role_key = _env("SUPABASE_SERVICE_ROLE_KEY")

    # Gemini (챗봇). 키가 비어 있으면 챗봇 주소는 503 "준비되지 않음"을 돌려줍니다.
    gemini_api_key = _env("GEMINI_API_KEY")
    # 기본은 가볍고 빠른 모델. 2026-12 확인 때 gemini-3.8-flash 는 수요 과다(503)·시간 초과가 잦았습니다.
    gemini_model = _env("GEMINI_MODEL") or "gemini-3.5-flash-lite"

    # 이 서버를 불러도 되는 화면 주소들(쉼표로 구분). 배포한 웹·앱 주소를 여기에 추가합니다.
    allowed_origins = [o.strip() for o in _env("ALLOWED_ORIGINS", "http://localhost:3000").split(",") if o.strip()]

    # 주소 모양으로 허용하는 화면들. (챗봇은 브라우저가 서버를 직접 부르므로 웹 주소가 허용돼 있어야 합니다)
    #   - 개발 중 localhost 의 어떤 포트든 (Flutter 웹은 실행할 때마다 포트가 바뀝니다)
    #   - Vercel 웹 미리보기: 배포마다 주소가 바뀌어 하나씩 적을 수 없습니다.
    #     jeju-hanbakwi-git-<브랜치>-dave-c2c3.vercel.app, jeju-hanbakwi-<해시>-dave-c2c3.vercel.app
    allowed_origin_regex = (
        r"http://(localhost|127\.0\.0\.1)(:\d+)?"
        r"|https://jeju-hanbakwi-[a-z0-9-]+-dave-c2c3\.vercel\.app"
    )


settings = Settings()
