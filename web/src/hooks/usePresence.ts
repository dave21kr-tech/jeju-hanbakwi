"use client";

// 같은 맵에 있는 다른 사람들의 위치를 받아 오고, 내 위치를 보냅니다.
// 어떤 통로(탭끼리 / 서버)인지는 lib/hareubang/presence.ts 가 정합니다. 여기는 순서만 관리합니다.
import { useEffect, useState, type RefObject } from "react";
import type { MapId } from "@/lib/hareubang/maps";
import type { PlayerState } from "@/lib/hareubang/movement";
import { applyMessage, pruneStale, type Players } from "@/lib/hareubang/players";
import { createPresenceTransport, type PresenceStatus } from "@/lib/hareubang/presence";
import { shouldSend, SEND_INTERVAL_MOVING } from "@/lib/hareubang/protocol";

/** me: 매 장면 바뀌는 내 상태(ref). 0.1초마다 들여다보고 바뀌었으면 보냅니다. */
export function usePresence(mapId: MapId, me: RefObject<PlayerState | null>) {
  const [players, setPlayers] = useState<Players>({});
  const [status, setStatus] = useState<PresenceStatus>("connecting");

  useEffect(() => {
    const transport = createPresenceTransport(mapId);
    let myId: string | null = null;
    let lastSent: PlayerState | null = null;
    let lastSentAt = 0;

    transport.start((msg) => {
      if (msg.type === "welcome") {
        myId = msg.id;
        return;
      }
      setPlayers((prev) => applyMessage(prev, msg, myId, Date.now()));
    }, setStatus);

    const timer = setInterval(() => {
      const now = Date.now();
      const current = me.current;
      if (current && shouldSend(lastSent, current, now - lastSentAt)) {
        transport.send(current);
        lastSent = { ...current };
        lastSentAt = now;
      }
      setPlayers((prev) => pruneStale(prev, now));
    }, SEND_INTERVAL_MOVING);

    // 탭을 닫을 때도 "나가요" 를 보내도록(정리 함수는 탭을 닫으면 불리지 않을 수 있어서)
    const leave = () => transport.stop();
    window.addEventListener("pagehide", leave);

    return () => {
      clearInterval(timer);
      window.removeEventListener("pagehide", leave);
      transport.stop();
      setPlayers({});
    };
  }, [mapId, me]);

  return { players, status };
}
