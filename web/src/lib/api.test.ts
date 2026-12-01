import { afterEach, describe, expect, it, vi } from "vitest";
import { API_URL, ApiError, fetchTopic, fetchWikiDoc, fetchWikiDocs } from "./api";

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
});
