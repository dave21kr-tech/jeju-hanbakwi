# 사진 출처 — 제주위키 (`my-jeju` 브랜치)

명소 문서 20편의 사진은 모두 [위키미디어 공용](https://commons.wikimedia.org)의 자유 라이선스 사진입니다.
`main` 브랜치에 강사가 모아 둔 사진(`api/static/photos/`, 가로 960px로 줄인 것)을 그대로 가져와 `web/public/photos/<slug>.jpg` 에 두었습니다.

## 라이선스 읽는 법

| 라이선스 | 몇 장 | 뜻 |
|---|---|---|
| CC0 · 퍼블릭 도메인 | 7 | 저작권을 포기했거나 끝난 사진. 출처 표시 없이 써도 됩니다(그래도 표시함) |
| CC BY | 4 | 무료로 쓸 수 있지만 **저작자·라이선스 표시가 조건** |
| CC BY-SA | 9 | CC BY 조건 + 사진을 고쳐서 다시 배포하면 같은 라이선스를 붙여야 함 |

- "무료이고 저작권 걱정이 없는" 사진은 CC0 · 퍼블릭 도메인 7장입니다. 나머지 13장은 무료지만 출처 표시가 조건이라, 문서 화면의 사진 아래에 "사진: 저작자 · 라이선스 (원본)"을 항상 보여 줍니다(`components/PhotoCredit.tsx`).
- 사진을 바꿀 때는 이 표와 `sample-wiki.json` 의 `image_credit` · `image_source_url` 을 함께 고칩니다. 테스트(`wiki.test.ts`)가 출처 빠짐과 파일 빠짐을 잡아 줍니다.
- 나중에 공공데이터(비짓제주·TourAPI) 사진으로 바꾸면 공공누리 유형(출처 표시 여부)을 확인합니다.

## 사진 목록

| 파일 | 명소 | 저작자 | 라이선스 | 원본 |
|---|---|---|---|---|
| `seongsan-ilchulbong.jpg` | 성산일출봉 | Korea.net / Korean Culture and Information Service | CC BY-SA 2.0 | [보기](https://commons.wikimedia.org/wiki/File:Seongsan_Ilchulbong_from_the_air.jpg) |
| `manjanggul.jpg` | 만장굴 | Gary Cycles | CC BY 2.0 | [보기](https://commons.wikimedia.org/wiki/File:Manjanggul_Lava_tube.jpg) |
| `hyeopjae-beach.jpg` | 협재해수욕장 | Lcarrion88 | CC BY-SA 4.0 | [보기](https://commons.wikimedia.org/wiki/File:Hyeopjae_Beach_Scenery.jpg) |
| `cheonjiyeon-falls.jpg` | 천지연폭포 | Martin Chen | CC BY 2.0 | [보기](https://commons.wikimedia.org/wiki/File:Korea-Jeju-Cheonjiyeon_Waterfall-01.jpg) |
| `saryeoni-forest.jpg` | 사려니숲길 | 기나ㅏㄴ | CC BY-SA 4.0 | [보기](https://commons.wikimedia.org/wiki/File:%EC%82%AC%EB%A0%A4%EB%8B%88%EC%88%B2%EA%B8%B8_%EC%99%B8%EB%B6%80_%EB%AA%A8%EC%8A%B5.jpg) |
| `dongmun-market.jpg` | 동문재래시장 | thddbwnd | CC BY 3.0 | [보기](https://commons.wikimedia.org/wiki/File:Jeju_dongmun_market_4.JPG) |
| `jeju-national-museum.jpg` | 국립제주박물관 | Republic of Korea | CC BY-SA 2.0 | [보기](https://commons.wikimedia.org/wiki/File:Jeju_Island_20141129_10_(15926202611).jpg) |
| `yongmeori-coast.jpg` | 용머리해안 | Sadopaul | CC BY 4.0 | [보기](https://commons.wikimedia.org/wiki/File:Cliff_at_Yongmeori_Beach_(2025-01)_2.jpg) |
| `saebyeol-oreum.jpg` | 새별오름 | Grapesurgeon | CC BY-SA 4.0 | [보기](https://commons.wikimedia.org/wiki/File:Saebyeol_Oreum_03.jpg) |
| `bijarim.jpg` | 비자림 | Sgroey | CC BY-SA 4.0 | [보기](https://commons.wikimedia.org/wiki/File:Bijarim_nutmeg_forest_jeju_korea_3.jpg) |
| `hamdeok-beach.jpg` | 함덕해수욕장 | Hong Da Hyeon | CC0 | [보기](https://commons.wikimedia.org/wiki/File:Hamdeok_Beach.jpg) |
| `daepo-jusangjeolli.jpg` | 대포 주상절리대 | Bernard Gagnon | CC0 | [보기](https://commons.wikimedia.org/wiki/File:Daepo_Jusangjeolli_Cliff_02.jpg) |
| `jeju-stone-park.jpg` | 제주돌문화공원 | Bernard Gagnon | CC0 | [보기](https://commons.wikimedia.org/wiki/File:Jeju_Stone_Park_11.jpg) |
| `gwakji-beach.jpg` | 곽지해수욕장 | Jeong seolah | CC0 | [보기](https://commons.wikimedia.org/wiki/File:Gwakji_Beach_in_Jeju_Island,_2022.jpg) |
| `jeongbang-falls.jpg` | 정방폭포 | Abasaa | 퍼블릭 도메인 | [보기](https://commons.wikimedia.org/wiki/File:Jeongbang_Waterfall_01.JPG) |
| `cheonjeyeon-falls.jpg` | 천제연폭포 | Abasaa | 퍼블릭 도메인 | [보기](https://commons.wikimedia.org/wiki/File:Cheonjeyeon_Waterfall_02.JPG) |
| `samseonghyeol.jpg` | 삼성혈 | Abasaa | 퍼블릭 도메인 | [보기](https://commons.wikimedia.org/wiki/File:Samseonghyeol_03.JPG) |
| `geum-oreum.jpg` | 금오름 | Grapesurgeon | CC BY-SA 4.0 | [보기](https://commons.wikimedia.org/wiki/File:Geum_Oreum_07.jpg) |
| `jeju-43-peace-park.jpg` | 제주4·3평화공원 | GtDX8NNO3Efn2oF6q0s3 | CC BY-SA 4.0 | [보기](https://commons.wikimedia.org/wiki/File:Jeju_4.3_Peace_Park_-_Memorial_Hall.jpg) |
| `seogwipo-olle-market.jpg` | 서귀포매일올레시장 | Seefooddiet | CC BY-SA 4.0 | [보기](https://commons.wikimedia.org/wiki/File:Seogwipo_Maeil_Olle_Market_03.jpg) |
