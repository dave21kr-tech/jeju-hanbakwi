# 제주위키 — 앱 (Flutter)

웹(`web/`, 제주위키)의 화면을 휴대폰 앱으로 옮긴 Flutter 앱입니다. 데이터는 웹과 같은 서버(`api/`)의 "제주위키" 주소(`docs/api.md`)에서 받습니다.

| 웹 화면 | 앱 화면 |
|---|---|
| `/` 홈 (소개 · 검색 · 태그 · 분류 원 · 최근 수정된 문서 · 둘러보기) | 하단 탭 **홈** (`screens/home_screen.dart`) |
| `/wiki` 명소 목록 (검색 · 지역 · 분류 필터와 개수) | 하단 탭 **명소** (`screens/wiki_list_screen.dart`) |
| `/wiki/[slug]` 문서 (앞뒤 문서 · 사진 출처 · 인포박스 · 목차 · 단락 · 각주 · 분류 상자 · 근처 관광지) | 카드를 누르면 열리는 문서 화면 (`screens/doc_detail_screen.dart`) |
| `/topics/food` · `transport` · `history` 주제 문서 | 하단 탭 **이야기** 안의 위쪽 탭 음식 · 교통 · 역사 (`screens/topics_screen.dart`) |
| `/hareubang` 돌하르방 힐링(3D) | 하단 탭 **하르방**. 맵 고르기는 앱 화면, 3D 는 웹 화면을 웹뷰로 띄움 (`screens/hareubang_screen.dart`) |

웹은 거르기 조건을 주소(`?q=&category=&area=`)에 두지만, 앱은 주소가 없어서 `app_scope.dart` 의 `ShellController` 에 둡니다.

## 실행 방법

서버(`api`, 8000)와 웹(`web`, 3000)을 먼저 켭니다. 사진(`/photos/…`)과 3D 화면은 웹에서 받아 오므로 웹도 켜져 있어야 합니다.

```bash
flutter pub get
cp env.example.json env.json        # Windows PowerShell 은 copy 를 쓰세요
flutter run --dart-define-from-file=env.json                 # 안드로이드 에뮬레이터
flutter run -d chrome --dart-define-from-file=env.json       # 크롬
```

안드로이드 빌드에는 Android SDK 의 **NDK 28.2.13676358** 이 필요합니다. 없으면 Android Studio → Settings → Android SDK → SDK Tools → "NDK (Side by side)" 에서 설치하거나, 명령으로 설치합니다.

```powershell
& "$env:LOCALAPPDATA\Android\sdk\cmdline-tools\latest\bin\android.exe" sdk install ndk/28.2.13676358
```

## 설정 값 (`env.json`)

- `API_URL`: 서버(FastAPI) 주소. 에뮬레이터는 `http://10.0.2.2:8000`, 크롬은 `http://localhost:8000` (에뮬레이터 주소를 적어 둬도 크롬에서는 자동으로 `localhost` 로 바꿉니다).
- `WEB_URL`: 웹(Next.js) 주소. 에뮬레이터는 `http://10.0.2.2:3000`. 위키 사진과 돌하르방 화면을 여기서 받습니다.

비밀 키는 넣지 않습니다(앱은 로그인을 쓰지 않습니다).

## 검사 명령

```bash
flutter analyze   # 정적 분석
flutter test      # 단위·위젯 테스트
```

## 폴더 안내 (`lib/`)

| 폴더·파일 | 하는 일 |
|---|---|
| `main.dart`, `app.dart` | 앱 시작점과 기본 틀(테마, 첫 화면). `app_scope.dart` 는 화면 어디서든 api · 문서 목록 · 탭 이동 · 웹 주소를 꺼내 쓰는 통로 |
| `screens/` | 화면. `home_shell.dart` 가 하단 탭(넓은 화면은 왼쪽 메뉴)을 맡음 |
| `controllers/` | 상태: `wiki_store`(명소 목록을 한 번 받아 여러 화면이 함께 씀), `page_loader`(문서 · 주제 한 편 불러오기) |
| `widgets/` | 여러 화면이 쓰는 작은 위젯: 문서 카드 · 격자, 문서 그림 · 사진 출처, 목차 · 단락 · 인포박스, 분류 원, 상태 화면, 웹뷰 |
| `models/wiki.dart` | 서버 응답 모양(명소 요약 · 문서 · 주제). 웹의 `wiki-types.ts` 와 짝 |
| `wiki.dart` | 순수 함수: 찾기 · 개수 · 앞뒤 문서 · 최근 문서 · 근처 관광지 · 사진 주소. 웹의 `lib/wiki.ts` · `lib/topics.ts` 와 같은 규칙 |
| `hareubang.dart` | 돌하르방 맵 소개와 웹 화면 주소. 웹의 `lib/hareubang/maps.ts` 와 짝 |
| `api/api_client.dart` | 서버와 통하는 **유일한 문**. 화면과 컨트롤러는 http 를 직접 부르지 않음 |
| `config.dart`, `brand.dart`, `theme.dart` | 설정 값 읽기 / 서비스 이름·문구 / 색·모서리(분류 색 포함) |

## 이걸 바꾸려면 어디를 고치나

| 바꾸고 싶은 것 | 고칠 곳 |
|---|---|
| 서비스 이름, 화면 문구 | `lib/brand.dart` (웹 `brand.ts` 와 함께) |
| 브랜드 색, 분류 색, 모서리 | `lib/theme.dart` — 값은 이 한 곳에서만 정의 |
| 분류 · 지역 · 자주 찾는 태그 · 주제 메뉴 | `lib/wiki.dart` (웹 `lib/wiki.ts` · `lib/topics.ts` 와 함께) |
| 분류 아이콘 | `lib/widgets/category_style.dart` |
| 하단 탭 | `lib/screens/home_shell.dart` 의 `_tabs` 와 `IndexedStack` 의 화면 순서 |
| 문서 화면으로 이동 | 어디서든 `openDoc(context, slug)` |
| 새 API 메서드 | ① `docs/api.md` ② `lib/models/` ③ `lib/api/api_client.dart` ④ 컨트롤러 ⑤ `test/api_client_test.dart` |
