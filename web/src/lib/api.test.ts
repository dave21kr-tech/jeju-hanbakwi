import { afterEach, describe, expect, it, vi } from "vitest";
import { API_URL, ApiError, askChat, fetchTopic, fetchWikiDoc, fetchWikiDocs } from "./api";

// 진짜 서버 대신 fetch 를 흉내 냅니다. 서버 없이도 "404 · 꺼짐 · 오류" 를 모두 확인할 수 있습니다.
function mockFetch(status: number, body: unknown = {}) {
  const fn = vi.fn<typeof fetch>(async () => new Response(JSON.stringify(body), { status }));
  vi.stubGlobal("fetch", fn);
  return fn;
}

afterEach(() => vi.unstubAllGlobals());

describe("lib/api", () => {
  it("목록은 items 만 꺼내고, 주소는 서버 주소 + /wiki", async () => {
    const fn = mockFetch(200, { items: [{ slug: "manjanggul" }], total: 1 });
    expect(await fetchWikiDocs()).toEqual([{ slug: "manjanggul" }]);
    expect(fn).toHaveBeenCalledWith(`${API_URL}/wiki`, { cache: "no-store" });
  });

  it("slug 는 주소에 안전하게 넣는다 (한글·기호)", async () => {
    const fn = mockFetch(200, { slug: "x" });
    await fetchWikiDoc("성산/../x");
    expect(fn.mock.calls[0][0]).toBe(`${API_URL}/wiki/${encodeURIComponent("성산/../x")}`);
  });

  it("404 는 null (없는 문서)", async () => {
    mockFetch(404, { detail: "문서를 찾을 수 없습니다." });
    expect(await fetchWikiDoc("nope")).toBeNull();
    expect(await fetchTopic("nope")).toBeNull();
  });

  it("서버 오류(500)와 서버 꺼짐은 ApiError", async () => {
    mockFetch(500);
    await expect(fetchWikiDocs()).rejects.toBeInstanceOf(ApiError);
    vi.stubGlobal("fetch", vi.fn(async () => { throw new TypeError("fetch failed"); }));
    await expect(fetchTopic("food")).rejects.toThrow("서버에 연결할 수 없어요.");
  });

  it("챗봇: POST /wiki/chat 에 질문과 history 를 보내고 답을 그대로 돌려준다", async () => {
    const answer = { answer: "만장굴을 추천해요.", sources: [{ kind: "wiki", slug: "manjanggul", title: "만장굴" }] };
    const fn = mockFetch(200, answer);
    const history = [{ role: "user" as const, text: "안녕" }];
    expect(await askChat("비 오는 날?", history)).toEqual(answer);
    const [url, init] = fn.mock.calls[0];
    expect(url).toBe(`${API_URL}/wiki/chat`);
    expect(init?.method).toBe("POST");
    expect(JSON.parse(String(init?.body))).toEqual({ message: "비 오는 날?", history });
  });

  it("챗봇: 키 없음(503) · AI 실패(502) · 서버 꺼짐은 알맞은 문구의 ApiError", async () => {
    mockFetch(503);
    await expect(askChat("x", [])).rejects.toThrow("챗봇이 아직 준비되지 않았어요.");
    mockFetch(502);
    await expect(askChat("x", [])).rejects.toThrow("AI 가 답하지 못했어요.");
    vi.stubGlobal("fetch", vi.fn(async () => { throw new TypeError("fetch failed"); }));
    await expect(askChat("x", [])).rejects.toThrow("서버에 연결할 수 없어요.");
  });
});
