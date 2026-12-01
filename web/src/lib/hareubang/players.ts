// 다른 사람들 목록을 메시지에 따라 고치는 순수 함수입니다(useReducer 처럼 새 객체를 돌려줍니다).
// 테스트: players.test.ts
import type { PlayerState } from "./movement";
import type { ServerMessage } from "./protocol";

export interface RemotePlayer extends PlayerState {
  id: string;
  /** 마지막으로 소식을 받은 시각(ms). 오래되면 지웁니다. */
  seenAt: number;
}

export type Players = Record<string, RemotePlayer>;

/** 이만큼 소식이 없으면 나간 것으로 봅니다(ms). 가만히 있어도 2초마다 오므로 세 번 놓친 셈. */
export const STALE_AFTER = 6000;

export function applyMessage(players: Players, msg: ServerMessage, myId: string | null, now: number): Players {
  if (msg.type === "welcome") return players;
  if (msg.id === myId) return players; // 서버가 돌려보낸 내 위치는 이미 화면에 있습니다.
  if (msg.type === "leave") {
    if (!(msg.id in players)) return players;
    const next = { ...players };
    delete next[msg.id];
    return next;
  }
  return { ...players, [msg.id]: { id: msg.id, x: msg.x, z: msg.z, yaw: msg.yaw, seated: msg.seated, seenAt: now } };
}

export function pruneStale(players: Players, now: number, staleAfter = STALE_AFTER): Players {
  const alive = Object.values(players).filter((p) => now - p.seenAt <= staleAfter);
  if (alive.length === Object.keys(players).length) return players; // 바뀐 게 없으면 같은 객체 → 다시 그리지 않음
  return Object.fromEntries(alive.map((p) => [p.id, p]));
}

/** 사람마다 발밑 고리 색. 같은 id 는 누구 화면에서나 같은 색입니다. */
const RING_COLORS = ["#f26b1d", "#0f766e", "#e11d48", "#7c3aed", "#ca8a04", "#2563eb", "#db2777", "#16a34a"];

export function colorForId(id: string): string {
  let hash = 0;
  for (const ch of id) hash = (hash * 31 + ch.charCodeAt(0)) >>> 0;
  return RING_COLORS[hash % RING_COLORS.length];
}

/** 머리 위에 띄울 짧은 이름(채팅이 없으니 누가 누군지만 구분). */
export function shortName(id: string): string {
  return `하르방 ${id.slice(0, 4).toUpperCase()}`;
}
