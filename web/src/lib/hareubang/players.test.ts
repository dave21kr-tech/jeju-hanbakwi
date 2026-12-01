import { describe, expect, it } from "vitest";
import { applyMessage, colorForId, pruneStale, STALE_AFTER, type Players } from "./players";
import { presenceUrl } from "./presence";

const s = (id: string, x = 0) => ({ type: "state" as const, id, x, z: 0, yaw: 0, seated: false });

describe("applyMessage", () => {
  it("state 로 다른 사람을 더하고 고친다", () => {
    let players: Players = {};
    players = applyMessage(players, s("b", 1), "me", 100);
    players = applyMessage(players, s("b", 2), "me", 200);
    expect(players.b).toMatchObject({ x: 2, seenAt: 200 });
  });

  it("내 id 로 온 state 는 무시한다", () => {
    expect(applyMessage({}, s("me"), "me", 0)).toEqual({});
  });

  it("leave 면 지운다 (없는 사람이면 그대로)", () => {
    const players = applyMessage({}, s("b"), "me", 0);
    expect(applyMessage(players, { type: "leave", id: "b" }, "me", 0)).toEqual({});
    expect(applyMessage(players, { type: "leave", id: "zz" }, "me", 0)).toBe(players);
  });
});

describe("pruneStale", () => {
  it("오래 소식이 없는 사람만 지운다", () => {
    let players: Players = {};
    players = applyMessage(players, s("old"), null, 0);
    players = applyMessage(players, s("new"), null, STALE_AFTER);
    expect(Object.keys(pruneStale(players, STALE_AFTER + 1))).toEqual(["new"]);
  });

  it("지울 게 없으면 같은 객체를 돌려준다 (다시 그리지 않게)", () => {
    const players = applyMessage({}, s("a"), null, 0);
    expect(pruneStale(players, 10)).toBe(players);
  });
});

describe("colorForId · presenceUrl", () => {
  it("같은 id 는 늘 같은 색", () => {
    expect(colorForId("abc")).toBe(colorForId("abc"));
  });

  it("서버 주소를 WebSocket 주소로 바꾼다", () => {
    expect(presenceUrl("http://localhost:8000", "beach")).toBe("ws://localhost:8000/ws/hareubang/beach");
    expect(presenceUrl("https://api.example.com", "gotjawal")).toBe("wss://api.example.com/ws/hareubang/gotjawal");
  });
});
