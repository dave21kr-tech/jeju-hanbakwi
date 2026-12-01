// 위키 문서 한 편의 모양입니다. 서버 응답(docs/api.md "제주위키")과 같은 모양입니다.

/** 문서 안의 한 단락 (위키보이지 순서: 개요 → 역사 → 가는 법 → 볼거리 → 여행 팁) */
export type WikiSection = {
  id: string; // 목차에서 바로 이동할 때 쓰는 영문 이름 (#history 처럼)
  heading: string;
  body: string;
};

/** 인포박스 한 줄 (예: "주소" / "제주시 구좌읍") */
export type InfoRow = {
  label: string;
  value: string;
};

/** 주제 문서 (음식 · 교통 · 역사): 관광지 하나가 아니라 제주 전체에 걸친 이야기 */
export type Topic = {
  slug: string; // food · transport · history
  title: string;
  one_liner: string;
  sections: WikiSection[];
  sources: string[];
  related: string[]; // 함께 보면 좋은 관광지 문서의 slug
  updated_at: string;
};

export type WikiDoc = {
  slug: string; // 주소에 쓰는 영문 이름 (/wiki/seongsan-ilchulbong)
  no: number; // 문서 번호. 목록에서 크게 보이는 001, 002 …
  title: string;
  category: string; // 분류 하나 (오름, 해변 …)
  area: string; // 동부 · 서부 · 남부 · 북부
  indoor: boolean;
  lat: number;
  lng: number;
  image_url: string | null; // 사진이 없으면 null → 분류 색의 대체 그림
  image_credit: string | null; // 사진 저작자 · 라이선스. 사진이 있으면 화면에 반드시 표시
  image_source_url: string | null; // 사진 원본 설명 쪽(위키미디어 공용) 주소
  one_liner: string;
  tags: string[];
  infobox: InfoRow[];
  sections: WikiSection[];
  sources: string[]; // 각주(출처)
  updated_at: string; // 마지막 수정일 YYYY-MM-DD
};

/** 목록(GET /wiki)에 오는 요약. 본문(인포박스·단락·각주)이 빠져 있습니다. */
export type WikiDocSummary = Omit<WikiDoc, "infobox" | "sections" | "sources">;
