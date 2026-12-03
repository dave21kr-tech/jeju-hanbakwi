import { describe, expect, it } from "vitest";
import { NAV, getTopic, isActiveNav, relatedDocs } from "./topics";
import { DOCS, TOPICS } from "./sample-data";

describe("주제 문서", () => {
  it("메뉴는 명소 · 음식 · 교통 · 역사 · 하르방 순서", () => {
    expect(NAV.map((item) => item.label)).toEqual(["명소", "음식", "교통", "역사", "챗봇", "하르방"]);
  });

  it("메뉴의 주제 주소와 이름이 임시 데이터(= DB 에 넣는 데이터)와 맞다", () => {
    expect(NAV.slice(1, 4)).toEqual(TOPICS.map((t) => ({ href: `/topics/${t.slug}`, label: t.title })));
  });

  it("모든 주제의 관련 관광지가 실제 문서에 있다 (임시 데이터 오타 방지)", () => {
    for (const topic of TOPICS) {
      expect(relatedDocs(topic, DOCS)).toHaveLength(topic.related.length);
    }
  });

  it("없는 관련 slug 는 빼고 돌려준다", () => {
    const topic = { ...getTopic(TOPICS, "food")!, related: ["dongmun-market", "nope"] };
    expect(relatedDocs(topic, DOCS).map((d) => d.slug)).toEqual(["dongmun-market"]);
  });

  it("없는 주제는 undefined", () => {
    expect(getTopic(TOPICS, "shopping")).toBeUndefined();
  });

  it("isActiveNav: 하위 주소까지 켜지고, 이름이 비슷한 주소는 켜지지 않는다", () => {
    expect(isActiveNav("/wiki", "/wiki")).toBe(true);
    expect(isActiveNav("/wiki/manjanggul", "/wiki")).toBe(true);
    expect(isActiveNav("/wikipedia", "/wiki")).toBe(false);
    expect(isActiveNav("/", "/wiki")).toBe(false);
  });
});
