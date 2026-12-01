import { describe, expect, it } from "vitest";
import { encodeState, parseServerMessage, SEND_INTERVAL_IDLE, SEND_INTERVAL_MOVING, shouldSend } from "./protocol";

const state = { x: 1.234567, z: -2.5, yaw: 0.789, seated: false };

describe("encodeState", () => {
  it("docs/api.md 모양으로, 소수 둘째 자리까지", () => {
    expect(JSON.parse(encodeState(state))).toEqual({ type: "state", x: 1.23, z: -2.5, yaw: 0.79, seated: false });
  });
});

describe("parseServerMessage", () => {
  it("welcome · state · leave 를 읽는다", () => {
    expect(parseServerMessage('{"type":"welcome","id":"abc"}')).toEqual({ type: "welcome", id: "abc" });
    expect(parseServerMessage('{"type":"leave","id":"abc"}')).toEqual({ type: "leave", id: "abc" });
    expect(parseServerMessage({ type: "state", id: "abc", x: 1, z: 2, yaw: 0.5, seated: true })).toEqual({
      type: "state",
      id: "abc",
      x: 1,
      z: 2,
      yaw: 0.5,
      seated: true,
    });
  });

  it("모양이 틀린 글은 null (화면이 죽지 않게)", () => {
    expect(parseServerMessage("not json")).toBeNull();
    expect(parseServerMessage('{"type":"chat","id":"abc","text":"hi"}')).toBeNull();
    expect(parseServerMessage('{"type":"state","id":"abc","x":"1","z":0,"yaw":0}')).toBeNull();
    expect(parseServerMessage('{"type":"state","id":"abc","x":9999,"z":0,"yaw":0}')).toBeNull();
    expect(parseServerMessage('{"type":"welcome","id":"<script>"}')).toBeNull();
    expect(parseServerMessage(null)).toBeNull();
  });

  it("seated 가 true 가 아니면 false 로 본다", () => {
    const msg = parseServerMessage({ type: "state", id: "a", x: 0, z: 0, yaw: 0, seated: "yes" });
    expect(msg).toMatchObject({ seated: false });
  });
});

describe("shouldSend", () => {
  it("처음에는 바로 보낸다", () => {
    expect(shouldSend(null, state, 0)).toBe(true);
  });

  it("움직이면 0.1초마다, 가만히 있으면 2초마다", () => {
    const moved = { ...state, x: state.x + 1 };
    expect(shouldSend(state, moved, SEND_INTERVAL_MOVING - 1)).toBe(false);
    expect(shouldSend(state, moved, SEND_INTERVAL_MOVING)).toBe(true);
    expect(shouldSend(state, state, SEND_INTERVAL_MOVING)).toBe(false);
    expect(shouldSend(state, state, SEND_INTERVAL_IDLE)).toBe(true);
  });

  it("앉기만 바꿔도 바뀐 것으로 본다", () => {
    expect(shouldSend(state, { ...state, seated: true }, SEND_INTERVAL_MOVING)).toBe(true);
  });
});
