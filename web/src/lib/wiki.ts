// 위키 문서를 찾고 거르는 순수 함수 모음입니다. 화면 없이 테스트합니다(wiki.test.ts).
// 지금은 임시 데이터에서 직접 찾지만, 서버를 만들면 lib/api.ts 호출로 바꿉니다.
import sampleWiki from "./sample-wiki.json";
import type { WikiDoc } from "./wiki-types";

export const DOCS: WikiDoc[] = sampleWiki;

/** 분류 목록. 홈의 원형 아이콘, 목록의 필터, 대체 그림 색이 모두 이 순서를 따릅니다. */
export const CATEGORIES = ["오름", "해변", "폭포", "동굴", "숲", "시장", "박물관"];

/** 지역 목록 (제주를 동서남북으로 나눔) */
export const AREAS = ["동부", "서부", "남부", "북부"];

export type DocFilter = { q?: string; category?: string; area?: string };

/** 검색어는 제목·한 줄 소개·태그에서 찾고, 분류·지역은 정확히 같은 것만 남깁니다. 빈 조건은 무시합니다. */
export function findDocs(docs: WikiDoc[], { q = "", category = "", area = "" }: DocFilter = {}): WikiDoc[] {
  const word = q.trim().toLowerCase();
  return docs.filter((doc) => {
    if (word && !`${doc.title} ${doc.one_liner} ${doc.tags.join(" ")}`.toLowerCase().includes(word)) return false;
    if (category && doc.category !== category) return false;
    if (area && doc.area !== area) return false;
    return true;
  });
}

/** 분류·지역마다 문서가 몇 개인지 셉니다. 목록 왼쪽 필터 옆 숫자에 씁니다. 없는 이름은 0. */
export function countBy(docs: WikiDoc[], key: "category" | "area", names: string[]): Record<string, number> {
  const counts: Record<string, number> = Object.fromEntries(names.map((name) => [name, 0]));
  for (const doc of docs) counts[doc[key]] = (counts[doc[key]] ?? 0) + 1;
  return counts;
}

export function getDoc(docs: WikiDoc[], slug: string): WikiDoc | undefined {
  return docs.find((doc) => doc.slug === slug);
}

/** 문서 번호 순서에서 앞·뒤 문서. 처음과 끝은 null (빙 돌지 않음) */
export function getNeighbors(docs: WikiDoc[], slug: string): { prev: WikiDoc | null; next: WikiDoc | null } {
  const sorted = [...docs].sort((a, b) => a.no - b.no);
  const index = sorted.findIndex((doc) => doc.slug === slug);
  if (index === -1) return { prev: null, next: null };
  return { prev: sorted[index - 1] ?? null, next: sorted[index + 1] ?? null };
}

/** 최근에 고친 문서부터 n개 (홈의 "최근 수정된 문서") */
export function recentDocs(docs: WikiDoc[], n: number): WikiDoc[] {
  return [...docs].sort((a, b) => b.updated_at.localeCompare(a.updated_at)).slice(0, n);
}

/** 두 좌표 사이 거리(km). 지구를 공으로 보고 계산하는 하버사인 공식입니다. */
export function distanceKm(a: { lat: number; lng: number }, b: { lat: number; lng: number }): number {
  const rad = (deg: number) => (deg * Math.PI) / 180;
  const dLat = rad(b.lat - a.lat);
  const dLng = rad(b.lng - a.lng);
  const h = Math.sin(dLat / 2) ** 2 + Math.cos(rad(a.lat)) * Math.cos(rad(b.lat)) * Math.sin(dLng / 2) ** 2;
  return 2 * 6371 * Math.asin(Math.sqrt(h));
}

/** 이 문서에서 가까운 다른 문서 n개 (문서 아래 "근처 관광지") */
export function nearbyDocs(docs: WikiDoc[], doc: WikiDoc, n: number): WikiDoc[] {
  return docs
    .filter((other) => other.slug !== doc.slug)
    .map((other) => ({ other, km: distanceKm(doc, other) }))
    .sort((a, b) => a.km - b.km)
    .slice(0, n)
    .map(({ other }) => other);
}

/** 문서 번호를 세 자리로: 7 → "007" */
export function docNumber(no: number): string {
  return String(no).padStart(3, "0");
}

/**
 * 원 둘레에 n개를 같은 간격으로 놓을 위치(%)를 돌려줍니다. 첫 번째는 맨 위(12시)입니다.
 * 홈의 분류 아이콘 원에 씁니다. radius 는 상자 크기 대비 % (50 이면 상자 테두리).
 */
export function circlePositions(n: number, radius: number): { left: number; top: number }[] {
  return Array.from({ length: n }, (_, i) => {
    const angle = (2 * Math.PI * i) / n - Math.PI / 2; // -90도에서 시작해야 12시 방향
    return {
      left: Math.round((50 + radius * Math.cos(angle)) * 10) / 10,
      top: Math.round((50 + radius * Math.sin(angle)) * 10) / 10,
    };
  });
}

/** 목록 주소의 쿼리 문자열. 빈 값은 빼서 주소를 깔끔하게 둡니다. ({ category: "숲" } → "?category=숲") */
export function wikiQuery(filter: DocFilter): string {
  const params = new URLSearchParams();
  for (const [key, value] of Object.entries(filter)) if (value) params.set(key, value);
  const text = params.toString();
  return text ? `?${text}` : "";
}
