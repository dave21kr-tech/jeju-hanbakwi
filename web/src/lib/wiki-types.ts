// 위키 문서 한 편의 모양입니다. 지금은 임시 데이터(sample-wiki.json)가 이 모양이고,
// 서버를 만들면 docs/api.md 에 같은 모양을 적은 뒤 서버 응답으로 바꿉니다.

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
  one_liner: string;
  tags: string[];
  infobox: InfoRow[];
  sections: WikiSection[];
  sources: string[]; // 각주(출처)
  updated_at: string; // 마지막 수정일 YYYY-MM-DD
};
