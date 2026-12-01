import { existsSync } from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import {
  AREAS,
  CATEGORIES,
  circlePositions,
  countBy,
  distanceKm,
  findDocs,
  getDoc,
  getNeighbors,
  nearbyDocs,
  recentDocs,
  wikiQuery,
} from "./wiki";
import { DOCS } from "./sample-data";

describe("임시 데이터", () => {
  it("모든 문서의 분류·지역이 정해진 목록 안에 있고, slug·번호가 겹치지 않는다", () => {
    for (const doc of DOCS) {
      expect(CATEGORIES).toContain(doc.category);
      expect(AREAS).toContain(doc.area);
      expect(doc.sections[0].id).toBe("overview");
    }
    expect(new Set(DOCS.map((d) => d.slug)).size).toBe(DOCS.length);
    expect(new Set(DOCS.map((d) => d.no)).size).toBe(DOCS.length);
  });
});

describe("사진", () => {
  it("명소 20편 모두 사진이 있고, 사진마다 출처(저작자·라이선스)와 원본 주소가 있다", () => {
    expect(DOCS).toHaveLength(20);
    for (const doc of DOCS) {
      expect(doc.image_url).toBe(`/photos/${doc.slug}.jpg`);
      expect(doc.image_credit).toMatch(/ · /); // "저작자 · 라이선스"
      expect(doc.image_source_url).toMatch(/^https:\/\/commons\.wikimedia\.org\/wiki\/File:/);
    }
  });

  it("사진 파일이 web/public/photos 에 실제로 있다 (주소만 있고 파일이 빠지는 실수 방지)", () => {
    const dir = path.resolve(import.meta.dirname, "../../public");
    for (const doc of DOCS) expect(existsSync(path.join(dir, doc.image_url!))).toBe(true);
  });
});

describe("findDocs", () => {
  it("조건이 없으면 전부", () => {
    expect(findDocs(DOCS)).toHaveLength(DOCS.length);
  });
  it("검색어는 제목·태그에서, 대소문자·앞뒤 공백 무시", () => {
    expect(findDocs(DOCS, { q: " 성산 " }).map((d) => d.slug)).toEqual(["seongsan-ilchulbong"]);
    expect(findDocs(DOCS, { q: "억새" }).map((d) => d.slug)).toEqual(["saebyeol-oreum"]);
  });
  it("분류와 지역을 함께 걸면 둘 다 맞는 것만", () => {
    const result = findDocs(DOCS, { category: "숲", area: "동부" });
    expect(result.length).toBeGreaterThan(0);
    expect(result.every((d) => d.category === "숲" && d.area === "동부")).toBe(true);
  });
  it("맞는 게 없으면 빈 배열", () => {
    expect(findDocs(DOCS, { q: "없는장소xyz" })).toEqual([]);
  });
});

describe("countBy", () => {
  it("없는 분류도 0으로 채우고, 합계는 전체 문서 수", () => {
    const counts = countBy(DOCS, "category", [...CATEGORIES, "카페"]);
    expect(counts["카페"]).toBe(0);
    expect(Object.values(counts).reduce((a, b) => a + b, 0)).toBe(DOCS.length);
  });
});

describe("getNeighbors", () => {
  it("첫 문서는 앞이 없고, 마지막 문서는 뒤가 없다", () => {
    const sorted = [...DOCS].sort((a, b) => a.no - b.no);
    expect(getNeighbors(DOCS, sorted[0].slug).prev).toBeNull();
    expect(getNeighbors(DOCS, sorted[1].slug).prev?.slug).toBe(sorted[0].slug);
    expect(getNeighbors(DOCS, sorted.at(-1)!.slug).next).toBeNull();
  });
  it("없는 slug 면 둘 다 null", () => {
    expect(getNeighbors(DOCS, "nope")).toEqual({ prev: null, next: null });
    expect(getDoc(DOCS, "nope")).toBeUndefined();
  });
});

describe("recentDocs", () => {
  it("수정일이 늦은 것부터 n개", () => {
    const result = recentDocs(DOCS, 3);
    expect(result).toHaveLength(3);
    expect(result[0].updated_at >= result[1].updated_at).toBe(true);
    expect(result[1].updated_at >= result[2].updated_at).toBe(true);
  });
});

describe("거리·근처 문서", () => {
  it("같은 점은 0km, 제주시~서귀포시는 대략 30km 안팎", () => {
    expect(distanceKm({ lat: 33.5, lng: 126.5 }, { lat: 33.5, lng: 126.5 })).toBe(0);
    const km = distanceKm({ lat: 33.4996, lng: 126.5312 }, { lat: 33.2541, lng: 126.56 });
    expect(km).toBeGreaterThan(25);
    expect(km).toBeLessThan(35);
  });
  it("자기 자신은 빼고 가까운 순서", () => {
    const manjanggul = getDoc(DOCS, "manjanggul")!;
    const result = nearbyDocs(DOCS, manjanggul, 2);
    expect(result.map((d) => d.slug)).not.toContain("manjanggul");
    expect(result[0].slug).toBe("bijarim");
  });
});

describe("작은 도우미", () => {
  it("circlePositions: 첫 점은 12시, 4개면 3시·6시·9시", () => {
    expect(circlePositions(4, 40)).toEqual([
      { left: 50, top: 10 },
      { left: 90, top: 50 },
      { left: 50, top: 90 },
      { left: 10, top: 50 },
    ]);
  });
  it("wikiQuery 는 빈 값을 뺀다", () => {
    expect(wikiQuery({})).toBe("");
    expect(wikiQuery({ q: "", category: "숲" })).toBe(`?category=${encodeURIComponent("숲")}`);
  });
});
