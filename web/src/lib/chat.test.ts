import { describe, expect, it } from "vitest";
import { canAsk, sourceHref, toHistory, type ChatMessage } from "./chat";

describe("lib/chat", () => {
  it("history 는 최근 6개만, role·text 만 보낸다", () => {
    const messages: ChatMessage[] = Array.from({ length: 9 }, (_, i) => ({
      role: i % 2 === 0 ? "user" : "model",
      text: `말${i}`,
      sources: [],
    }));
    const history = toHistory(messages);
    expect(history.map((h) => h.text)).toEqual(["말3", "말4", "말5", "말6", "말7", "말8"]);
    expect(history[0]).toEqual({ role: "model", text: "말3" });
    expect(toHistory([])).toEqual([]);
  });

  it("긴 답은 서버 한도(1000자)에 맞춰 자른다", () => {
    expect(toHistory([{ role: "model", text: "가".repeat(1200) }])[0].text).toHaveLength(1000);
  });

  it("근거 문서 주소: 명소는 /wiki, 주제는 /topics", () => {
    expect(sourceHref({ kind: "wiki", slug: "manjanggul", title: "만장굴" })).toBe("/wiki/manjanggul");
    expect(sourceHref({ kind: "topic", slug: "food", title: "음식" })).toBe("/topics/food");
    expect(sourceHref({ kind: "wiki", slug: "a/b", title: "x" })).toBe("/wiki/a%2Fb");
  });

  it("빈칸만 있거나 300자를 넘는 질문은 보내지 않는다", () => {
    expect(canAsk("  ")).toBe(false);
    expect(canAsk("비 오는 날?")).toBe(true);
    expect(canAsk("가".repeat(300))).toBe(true);
    expect(canAsk("가".repeat(301))).toBe(false);
  });
});
