// 여러 명이 함께 있을 때 주고받는 메시지 모양입니다. docs/api.md "돌하르방 힐링" 과 같습니다.
// 받은 글은 믿지 않고 여기서 한 번 검사한 것만 화면에 넘깁니다. 테스트: protocol.test.ts
import type { PlayerState } from "./movement";

export type ServerMessage =
  | { type: "welcome"; id: string }
  | ({ type: "state"; id: string } & PlayerState)
  | { type: "leave"; id: string };

/** 맵 범위보다 넉넉하게. 이 밖의 좌표는 고장 난 값으로 보고 버립니다. */
const MAX_COORD = 60;
const ID_PATTERN = /^[A-Za-z0-9_-]{1,40}$/;

const round2 = (n: number) => Math.round(n * 100) / 100;

/** 내 상태를 보낼 글로 바꿉니다. 소수 둘째 자리까지만 보내 데이터를 줄입니다(1cm 면 충분). */
export function encodeState(state: PlayerState): string {
  return JSON.stringify({ type: "state", x: round2(state.x), z: round2(state.z), yaw: round2(state.yaw), seated: state.seated });
}

function isCoord(v: unknown): v is number {
  return typeof v === "number" && Number.isFinite(v) && Math.abs(v) <= MAX_COORD;
}

function isId(v: unknown): v is string {
  return typeof v === "string" && ID_PATTERN.test(v);
}

/** 서버(또는 다른 탭)에서 온 글을 검사합니다. 모양이 틀리면 null — 화면은 조용히 무시합니다. */
export function parseServerMessage(raw: unknown): ServerMessage | null {
  let data: unknown = raw;
  if (typeof raw === "string") {
    try {
      data = JSON.parse(raw);
    } catch {
      return null;
    }
  }
  if (typeof data !== "object" || data === null) return null;
  const m = data as Record<string, unknown>;
  if (!isId(m.id)) return null;

  switch (m.type) {
    case "welcome":
      return { type: "welcome", id: m.id };
    case "leave":
      return { type: "leave", id: m.id };
    case "state":
      if (!isCoord(m.x) || !isCoord(m.z) || typeof m.yaw !== "number" || !Number.isFinite(m.yaw)) return null;
      return { type: "state", id: m.id, x: m.x, z: m.z, yaw: m.yaw, seated: m.seated === true };
    default:
      return null;
  }
}

/** 움직이는 동안 보내는 간격(ms). 1초에 10번. */
export const SEND_INTERVAL_MOVING = 100;
/** 가만히 있을 때 "아직 여기 있어요" 를 보내는 간격(ms). */
export const SEND_INTERVAL_IDLE = 2000;

/** 지금 보낼지 정합니다. 바뀐 게 있으면 자주, 없으면 가끔만 보냅니다. */
export function shouldSend(last: PlayerState | null, current: PlayerState, msSinceLastSend: number): boolean {
  if (!last) return true;
  const changed =
    Math.abs(last.x - current.x) > 0.01 ||
    Math.abs(last.z - current.z) > 0.01 ||
    Math.abs(last.yaw - current.yaw) > 0.02 ||
    last.seated !== current.seated;
  return changed ? msSinceLastSend >= SEND_INTERVAL_MOVING : msSinceLastSend >= SEND_INTERVAL_IDLE;
}
