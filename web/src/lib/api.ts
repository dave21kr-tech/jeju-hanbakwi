// 서버(api)를 부르는 곳은 이 파일 하나입니다. 화면은 fetch 를 직접 쓰지 않고 여기 함수만 부릅니다.
// 주소와 응답 모양은 docs/api.md "제주위키" 와 같습니다.
import type { Topic, WikiDoc, WikiDocSummary } from "./wiki-types";

// 서버 주소. 이름에 NEXT_PUBLIC_ 이 붙어 브라우저에도 보이므로 비밀 값을 넣지 않습니다(주소만).
export const API_URL = (process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000").replace(/\/+$/, "");

/** 서버가 꺼져 있거나 고장 났을 때. 화면에서는 app/error.tsx 가 받아 "다시 시도" 를 보여 줍니다. */
export class ApiError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "ApiError";
  }
}

/** 404 는 "없는 문서" 라서 null 로 돌려주고(화면이 notFound 로 처리), 나머지 실패는 ApiError 로 던집니다. */
async function getJson<T>(path: string): Promise<T | null> {
  let res: Response;
  try {
    // 문서를 고치면 바로 보이도록 매번 새로 묻습니다(교재에서 결과를 헷갈리지 않게).
    res = await fetch(`${API_URL}${path}`, { cache: "no-store" });
  } catch {
    throw new ApiError("서버에 연결할 수 없어요.");
  }
  if (res.status === 404) return null;
  if (!res.ok) throw new ApiError(`서버가 응답하지 못했어요. (${res.status})`);
  return (await res.json()) as T;
}

/** 명소 문서 전체(요약). 20편 정도라 한 번에 받고, 검색·거르기는 화면에서 순수 함수(findDocs)로 합니다. */
export async function fetchWikiDocs(): Promise<WikiDocSummary[]> {
  const body = await getJson<{ items: WikiDocSummary[]; total: number }>("/wiki");
  return body?.items ?? [];
}

/** 명소 문서 한 편(본문 포함). 없으면 null */
export function fetchWikiDoc(slug: string): Promise<WikiDoc | null> {
  return getJson<WikiDoc>(`/wiki/${encodeURIComponent(slug)}`);
}

/** 주제 문서 한 편(음식 · 교통 · 역사). 없으면 null */
export function fetchTopic(slug: string): Promise<Topic | null> {
  return getJson<Topic>(`/topics/${encodeURIComponent(slug)}`);
}
