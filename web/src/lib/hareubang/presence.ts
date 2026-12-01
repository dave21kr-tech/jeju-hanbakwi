// "다른 사람 위치를 주고받는 통로"를 바꿔 끼울 수 있게 모양 하나로 묶었습니다.
//  - local : 서버 없이 같은 브라우저의 다른 탭끼리 (BroadcastChannel). 지금 기본값.
//  - server: api 서버의 WebSocket (docs/api.md "돌하르방 힐링"). 서버를 만들면 이쪽으로 바꿉니다.
// 화면(usePresence)은 어느 통로인지 모르고 start · send · stop 만 부릅니다.
import { API_URL } from "../api";
import type { MapId } from "./maps";
import type { PlayerState } from "./movement";
import { encodeState, parseServerMessage, type ServerMessage } from "./protocol";

/** connecting: 잇는 중 · online: 서버와 연결됨 · local: 서버 없이 탭끼리 · offline: 서버에 못 붙음(혼자 놀기) */
export type PresenceStatus = "connecting" | "online" | "local" | "offline";

export interface PresenceTransport {
  start(onMessage: (msg: ServerMessage) => void, onStatus: (status: PresenceStatus) => void): void;
  send(state: PlayerState): void;
  stop(): void;
}

function randomId(): string {
  return Math.random().toString(36).slice(2, 10);
}

/** 서버 없이 같은 브라우저의 탭끼리 보이게 합니다. 서버 역할(id 붙이기, 나갈 때 알리기)을 탭이 스스로 합니다. */
export function createLocalTransport(map: MapId): PresenceTransport {
  const id = randomId();
  let channel: BroadcastChannel | null = null;

  return {
    start(onMessage, onStatus) {
      if (typeof BroadcastChannel === "undefined") {
        onStatus("offline");
        return;
      }
      channel = new BroadcastChannel(`hareubang-${map}`);
      channel.onmessage = (event) => {
        const msg = parseServerMessage(event.data);
        if (msg) onMessage(msg);
      };
      onMessage({ type: "welcome", id });
      onStatus("local");
    },
    send(state) {
      // 서버가 붙여 줄 id 를 직접 붙여 보냅니다.
      channel?.postMessage(JSON.stringify({ ...JSON.parse(encodeState(state)), id }));
    },
    stop() {
      channel?.postMessage(JSON.stringify({ type: "leave", id }));
      channel?.close();
      channel = null;
    },
  };
}

/** http://localhost:8000 → ws://localhost:8000/ws/hareubang/beach */
export function presenceUrl(apiUrl: string, map: MapId): string {
  return `${apiUrl.replace(/^http/, "ws")}/ws/hareubang/${map}`;
}

/** 서버 WebSocket. 끊기면 1 → 2 → 4 … 최대 10초 간격으로 다시 잇습니다. 그동안 화면은 혼자 놀기로 계속됩니다. */
export function createServerTransport(map: MapId, apiUrl = API_URL): PresenceTransport {
  let socket: WebSocket | null = null;
  let retryTimer: ReturnType<typeof setTimeout> | null = null;
  let retryDelay = 1000;
  let stopped = false;

  function connect(onMessage: (msg: ServerMessage) => void, onStatus: (s: PresenceStatus) => void) {
    onStatus("connecting");
    socket = new WebSocket(presenceUrl(apiUrl, map));
    socket.onopen = () => {
      retryDelay = 1000;
      onStatus("online");
    };
    socket.onmessage = (event) => {
      const msg = parseServerMessage(event.data);
      if (msg) onMessage(msg);
    };
    socket.onclose = () => {
      if (stopped) return;
      onStatus("offline");
      retryTimer = setTimeout(() => connect(onMessage, onStatus), retryDelay);
      retryDelay = Math.min(retryDelay * 2, 10_000);
    };
  }

  return {
    start(onMessage, onStatus) {
      stopped = false;
      connect(onMessage, onStatus);
    },
    send(state) {
      if (socket?.readyState === WebSocket.OPEN) socket.send(encodeState(state));
    },
    stop() {
      stopped = true;
      if (retryTimer) clearTimeout(retryTimer);
      socket?.close();
      socket = null;
    },
  };
}

/** .env.local 에 NEXT_PUBLIC_MULTIPLAYER=server 를 넣으면 서버 통로를 씁니다. */
export function createPresenceTransport(map: MapId): PresenceTransport {
  return process.env.NEXT_PUBLIC_MULTIPLAYER === "server" ? createServerTransport(map) : createLocalTransport(map);
}
