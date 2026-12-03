# API 명세 — 제주 한 바퀴

웹(Next.js)과 앱(Flutter)이 함께 쓰는 약속입니다. 서버(FastAPI)는 이 문서대로 응답합니다.

- 로컬 주소: `http://localhost:8000` (안드로이드 에뮬레이터에서는 `http://10.0.2.2:8000`)
- 직접 눌러 보기: `http://localhost:8000/docs`
- 모든 응답은 JSON, 오류는 `{ "detail": "설명" }`
- 로그인이 필요한 주소는 `Authorization: Bearer <Supabase 액세스 토큰>` 헤더가 있어야 하고, 없거나 틀리면 `401`

## 자료 모양

### Spot (관광지)

```json
{
  "id": 1,
  "title": "성산일출봉",
  "category": "관광지",
  "area": "동부",
  "address": "제주특별자치도 서귀포시 성산읍 일출로 284-12",
  "lat": 33.4581,
  "lng": 126.9426,
  "image_url": null,
  "image_credit": null,
  "image_source_url": null,
  "overview": "긴 소개 글",
  "one_liner": "한 줄 소개",
  "theme_tags": ["오름", "바다", "사진"],
  "indoor": false
}
```

- `image_url` 은 `null` 일 수 있습니다(화면은 대체 그림을 보여 줍니다). 값이 있으면 항상 `http` 로 시작하는 완성된 주소입니다. 우리 서버에 있는 사진은 요청이 들어온 서버 주소가 앞에 붙어 옵니다(예: `http://localhost:8000/photos/S001.jpg`, 에뮬레이터에서는 `http://10.0.2.2:8000/photos/S001.jpg`).
- `image_credit` 은 사진의 저작자와 라이선스입니다(예: `"홍길동 · CC BY-SA 4.0"`). 값이 있으면 **상세 화면의 사진 아래에 반드시 보여 줍니다.** `image_source_url` 이 있으면 그 글자를 원본 쪽으로 가는 링크로 만듭니다. 둘 다 `null` 일 수 있습니다.
- `category`: 관광지 · 문화시설 · 축제 · 레포츠 · 쇼핑 · 음식점
- `area`: 제주시 · 서귀포시 · 동부 · 서부

### Itinerary (일정)

```json
[
  {
    "day": 1,
    "date": "2026-12-01",
    "weather": "비",
    "items": [
      { "time": "오전", "spot_id": 12, "title": "아쿠아플라넷 제주", "reason": "비가 와도 즐길 수 있는 실내 코스" }
    ]
  }
]
```

- `time`: 오전 · 점심 · 오후 · 저녁
- `date`, `weather` 는 `null` 일 수 있습니다.

## 주소 목록

| 방법 | 주소 | 로그인 | 설명 |
|---|---|---|---|
| GET | `/health` | - | `{ "status": "ok" }` |
| GET | `/status` | - | 무엇이 연결됐는지 (운영 확인용) |
| GET | `/meta` | - | 화면에서 쓰는 선택지 |
| GET | `/spots` | - | 관광지 목록 |
| GET | `/spots/{id}` | - | 관광지 한 곳 (없으면 404) |
| GET | `/weather` | - | 제주시·서귀포시 오늘부터 4일 날씨 |
| POST | `/agent/plan` | - | AI 일정 짜기 |
| GET | `/me` | 필요 | 로그인한 사용자 |
| GET | `/me/favorites` | 필요 | 찜한 관광지 목록 |
| POST | `/me/favorites` | 필요 | 찜 추가 |
| DELETE | `/me/favorites/{spot_id}` | 필요 | 찜 삭제 |
| GET | `/me/trips` | 필요 | 저장한 일정 목록 |
| POST | `/me/trips` | 필요 | 일정 저장 |
| DELETE | `/me/trips/{id}` | 필요 | 일정 삭제 |

### GET /status

배포한 뒤 문제가 생기면 가장 먼저 여는 주소입니다. 키 값은 나오지 않고 "있다/없다"만 나옵니다.

```json
{ "database": "ok", "spots": 68, "ai": "ai", "login": "on", "photos": 55 }
```

- `database`: `ok` 또는 `error`(DB 주소·키가 틀렸거나 테이블이 없음). `error` 면 `spots` 는 `null`.
- `spots`: 관광지 수. `0` 이면 데이터를 아직 넣지 않은 것.
- `ai`: `ai`(AI 키가 있어 AI 로 일정을 짬) 또는 `rule`(키가 없어 규칙으로만 짬).
- `login`: `on` 또는 `off`(Supabase 설정이 비어 있음).
- `photos`: 서버에 들어 있는 사진 수.

### GET /meta

```json
{
  "themes": ["바다", "오름", "숲", "폭포", "박물관", "체험", "카페", "시장", "역사", "아이와", "사진", "드라이브"],
  "areas": ["제주시", "서귀포시", "동부", "서부"],
  "categories": ["관광지", "문화시설", "축제", "레포츠", "쇼핑", "음식점"]
}
```

### GET /spots

쿼리(모두 선택):

| 이름 | 예 | 뜻 |
|---|---|---|
| `q` | `폭포` | 이름·한 줄 소개에서 찾기 |
| `theme` | `바다` | 테마 태그 하나 |
| `area` | `동부` | 지역 |
| `category` | `관광지` | 분류 |
| `indoor` | `true` / `false` | 실내 / 실외 |
| `page` | `1` | 쪽 번호(1부터) |
| `size` | `20` | 한 쪽 개수(1~50, 기본 20) |

응답:

```json
{ "items": [ Spot, ... ], "total": 42, "page": 1, "size": 20 }
```

### GET /weather

```json
{
  "rainy_today": true,
  "message": "오늘 제주는 비 소식이 있어요. 실내 코스를 추천해요.",
  "areas": [
    {
      "area": "제주시",
      "days": [
        { "date": "2026-12-01", "label": "비", "icon": "rain", "temp_min": 8.1, "temp_max": 12.4, "rain_prob": 80 }
      ]
    },
    { "area": "서귀포시", "days": [ ... ] }
  ]
}
```

- `icon`: `sun` · `cloud` · `rain` · `snow` · `fog`
- `days` 는 오늘부터 4일. 날씨 서비스가 응답하지 않으면 `503`.

### POST /agent/plan

요청:

```json
{ "message": "부모님과 2박 3일, 많이 걷지 않는 코스", "days": 2, "companions": "부모님", "start_date": "2026-12-01" }
```

- `message` 필수(1~500자). `days` 1~3(기본 2). `companions`, `start_date` 는 선택.

응답:

```json
{
  "mode": "ai",
  "answer": "짧은 설명 글",
  "itinerary": [ ... Itinerary ... ],
  "sources": [ Spot, ... ]
}
```

- `mode`: `ai`(AI 가 짠 일정) 또는 `rule`(AI 를 쓸 수 없을 때 규칙으로 짠 일정). 화면은 `rule` 일 때 "간단 추천" 표시를 붙입니다.
- `sources` 는 일정에 나온 관광지입니다. 일정의 `spot_id` 는 항상 `sources` 안에 있습니다.
- 하루 안의 항목은 오전 → 점심 → 오후 → 저녁 순으로 옵니다.
- 글에서 말한 관광지는 먼저 넣습니다(규칙 방식은 하루 3곳까지). 다 넣지 못하면 `answer` 에 넣지 못한 곳을 적어 줍니다.

### GET /me

```json
{ "id": "사용자 UUID", "email": "user@example.com" }
```

### 찜

- `GET /me/favorites` → `[ Spot, ... ]` (최근에 찜한 순)
- `POST /me/favorites` 요청 `{ "spot_id": 12 }` → `201` `{ "spot_id": 12 }` (이미 찜했어도 201, 없는 관광지면 404)
- `DELETE /me/favorites/12` → `204` (본문 없음)

### 저장한 일정

- `GET /me/trips` → `[ { "id": 3, "title": "부모님과 제주", "itinerary": [ ... ], "created_at": "2026-12-01T03:00:00+00:00" } ]`
- `POST /me/trips` 요청 `{ "title": "부모님과 제주", "itinerary": [ ... ] }` → `201` 저장된 일정
- `DELETE /me/trips/3` → `204` (내 일정이 아니면 404)

---

## 제주위키 (my-jeju 브랜치)

명소 문서와 주제 문서(음식 · 교통 · 역사)를 돌려주는 주소와, 그 문서로 답하는 챗봇(`POST /wiki/chat`)입니다. 누구나 볼 수 있습니다(로그인 없음).
DB 테이블: `wiki_docs`, `wiki_topics` (`supabase/migrations/003_wiki.sql`). 임시 데이터: `supabase/seed_wiki.sql` (명소 20 · 주제 3).

### 자료 모양

`WikiDocSummary` (목록에 쓰는 짧은 모양)

| 필드 | 타입 | 설명 |
|---|---|---|
| slug | string | 주소에 쓰는 영문 이름 (`hamdeok-beach`) |
| no | int | 문서 번호. 순서(앞뒤 문서)에만 쓰고 화면에는 보이지 않음 |
| title | string | 이름 |
| category | string | 분류: 오름 · 해변 · 폭포 · 동굴 · 숲 · 시장 · 박물관 · 유적 |
| area | string | 지역: 동부 · 서부 · 남부 · 북부 |
| indoor | bool | 실내면 true |
| lat, lng | float | 좌표 (근처 관광지 계산) |
| image_url | string \| null | 사진 주소 (`/photos/<slug>.jpg`, 웹이 내줌) |
| image_credit | string \| null | "저작자 · 라이선스". 사진이 있으면 화면에 반드시 표시 |
| image_source_url | string \| null | 사진 원본 설명 쪽 주소 |
| one_liner | string | 한 줄 소개 |
| tags | string[] | 태그 |
| updated_at | string | 마지막 수정일 `YYYY-MM-DD` |

`WikiDoc` = `WikiDocSummary` + 아래 필드

| 필드 | 타입 | 설명 |
|---|---|---|
| infobox | {label, value}[] | 인포박스 줄 |
| sections | {id, heading, body}[] | 단락. 첫 단락 id 는 `overview` |
| sources | string[] | 각주(출처) |

`Topic`: `slug`, `title`, `one_liner`, `sections`(위와 같음), `sources`, `related`(함께 볼 명소 slug 목록), `updated_at`

### GET /wiki/meta

```json
{ "categories": ["오름", "해변", "폭포", "동굴", "숲", "시장", "박물관", "유적"], "areas": ["동부", "서부", "남부", "북부"] }
```

### GET /wiki

| 인자 | 설명 |
|---|---|
| q | 검색어. 이름·한 줄 소개에 들어 있거나 태그와 같은 것. 필터 기호(`,` `(` `*` 등)는 지우고 30자까지 |
| category | 분류 하나 (정확히 같은 것) |
| area | 지역 하나 |

응답: `{ "items": WikiDocSummary[], "total": int }` — 문서 번호(`no`) 작은 순. 맞는 게 없으면 `items: []`, `total: 0`.

### GET /wiki/{slug}

응답: `WikiDoc`. 없으면 `404 {"detail": "문서를 찾을 수 없습니다."}`

### GET /topics

응답: `{ "items": [{ "slug", "title", "one_liner" }] }` — 메뉴 순서(음식 → 교통 → 역사)

### GET /topics/{slug}

응답: `Topic`. 없으면 `404 {"detail": "주제를 찾을 수 없습니다."}`

### POST /wiki/chat

제주에 대해 묻는 챗봇. 서버가 DB 의 위키 문서(`wiki_docs`, `wiki_topics`)를 AI(Gemini)에게 건네고, 그 문서에 근거해서만 답하게 합니다. 누구나 쓸 수 있습니다(로그인 없음).

요청

```json
{ "message": "비 오는 날 갈 만한 곳?", "history": [{ "role": "user", "text": "..." }, { "role": "model", "text": "..." }] }
```

| 필드 | 타입 | 설명 |
|---|---|---|
| message | string | 질문. 1~300자 |
| history | {role, text}[] | 앞서 나눈 대화(선택). role 은 `user` 또는 `model`, text 는 1000자까지. 서버는 최근 6개만 씀 (20개를 넘으면 422) |

응답

```json
{ "answer": "실내인 만장굴을 추천해요. ...", "sources": [{ "kind": "wiki", "slug": "manjanggul", "title": "만장굴" }] }
```

| 필드 | 타입 | 설명 |
|---|---|---|
| answer | string | 답 (한국어 존댓말, 600자까지) |
| sources | {kind, slug, title}[] | 답의 근거 문서. kind 는 `wiki`(명소 → `/wiki/{slug}`) 또는 `topic`(주제 → `/topics/{slug}`). DB 에 없는 문서는 서버가 버림. 근거가 없으면 `[]` |

오류

| 상태 | detail | 언제 |
|---|---|---|
| 422 | (FastAPI 기본) | 질문이 비었거나 너무 김 |
| 503 | `챗봇이 아직 준비되지 않았습니다.` | 서버에 `GEMINI_API_KEY` 가 없음 |
| 502 | `AI 가 답하지 못했습니다. 잠시 뒤 다시 물어봐 주세요.` | AI 호출 실패 · 시간 초과 · 이상한 답 |

## 돌하르방 힐링 — 함께 머물기 (WebSocket, 계획)

> ⏳ **서버는 아직 만들지 않았습니다.** 웹 화면은 이 약속대로 메시지를 주고받도록 먼저 만들어 두었고,
> 서버가 없는 동안에는 같은 브라우저의 다른 탭끼리만 서로 보입니다(BroadcastChannel). 서버를 만들면
> `web/.env.local` 에 `NEXT_PUBLIC_MULTIPLAYER=server` 를 넣어 이 주소로 바꿉니다.

| 방법 | 주소 | 로그인 | 설명 |
|---|---|---|---|
| WebSocket | `/ws/hareubang/{map}` | - | `map`: `gotjawal`(곶자왈) · `beach`(해변). 같은 맵에 들어온 사람끼리 위치를 나눕니다 |

- 채팅은 일부러 없습니다. 위치·시선·앉음 말고는 아무것도 주고받지 않습니다(운영 부담과 악용을 줄이려고).
- 모든 메시지는 JSON 한 줄이고 `type` 으로 구분합니다. 모르는 `type` 이나 모양이 틀린 메시지는 무시합니다.
- 좌표는 미터 단위, 바닥은 높이 0 이라 `x`, `z` 만 씁니다. `yaw` 는 바라보는 방향(라디안, 0 = +z 쪽).

### 화면 → 서버

```json
{ "type": "state", "x": 1.5, "z": -3.2, "yaw": 0.78, "seated": false }
```

- 움직이는 동안 1초에 최대 10번, 멈춰 있으면 2초마다 한 번 보냅니다(살아 있다는 표시).
- 서버는 숫자가 아니거나 맵 범위(±60m) 밖인 값을 버립니다. `id` 는 서버가 정하므로 보내지 않습니다.

### 서버 → 화면

```json
{ "type": "welcome", "id": "a1b2c3" }
{ "type": "state", "id": "d4e5f6", "x": 1.5, "z": -3.2, "yaw": 0.78, "seated": true }
{ "type": "leave", "id": "d4e5f6" }
```

- `welcome`: 연결 직후 한 번. 내 `id`. 서버가 보내는 `state` 중 내 `id` 는 화면이 무시합니다.
- `state`: 같은 맵의 다른 사람 위치. 새로 들어온 사람에게는 이미 있는 사람들의 마지막 `state` 를 한 번씩 보냅니다.
- `leave`: 연결이 끊긴 사람. 화면은 `leave` 가 없어도 6초 동안 소식이 없는 사람을 지웁니다.
