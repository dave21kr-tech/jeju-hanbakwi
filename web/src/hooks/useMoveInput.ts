"use client";

// 키보드(WASD · 방향키)와 화면 단추(휴대폰)를 합쳐 "앞뒤·좌우" 입력 하나로 만듭니다.
// 매 장면(useFrame)마다 읽는 값이라 state 가 아닌 ref 에 둡니다 — 바뀔 때마다 화면을 다시 그리지 않으려고.
import { useCallback, useEffect, useRef } from "react";
import type { MoveInput } from "@/lib/hareubang/movement";

export type PadDirection = "forward" | "back" | "left" | "right";

const KEY_TO_DIRECTION: Record<string, PadDirection> = {
  KeyW: "forward",
  ArrowUp: "forward",
  KeyS: "back",
  ArrowDown: "back",
  KeyA: "left",
  ArrowLeft: "left",
  KeyD: "right",
  ArrowRight: "right",
};

function toInput(pressed: Set<PadDirection>): MoveInput {
  return {
    forward: (pressed.has("forward") ? 1 : 0) - (pressed.has("back") ? 1 : 0),
    right: (pressed.has("right") ? 1 : 0) - (pressed.has("left") ? 1 : 0),
  };
}

/** onToggleSeat: 스페이스바를 누르면 부릅니다(자리 잡기 / 일어서기). */
export function useMoveInput(onToggleSeat: () => void) {
  const input = useRef<MoveInput>({ forward: 0, right: 0 });
  const keys = useRef(new Set<PadDirection>());
  const pad = useRef(new Set<PadDirection>());

  const refresh = useCallback(() => {
    input.current = toInput(new Set([...keys.current, ...pad.current]));
  }, []);

  useEffect(() => {
    const onKey = (down: boolean) => (event: KeyboardEvent) => {
      // 글자를 입력하는 칸에서는 가로채지 않습니다.
      if (event.target instanceof HTMLInputElement || event.target instanceof HTMLTextAreaElement) return;
      if (event.code === "Space") {
        event.preventDefault(); // 페이지가 아래로 내려가지 않게
        if (down && !event.repeat) onToggleSeat();
        return;
      }
      const dir = KEY_TO_DIRECTION[event.code];
      if (!dir) return;
      event.preventDefault();
      if (down) keys.current.add(dir);
      else keys.current.delete(dir);
      refresh();
    };
    const keydown = onKey(true);
    const keyup = onKey(false);
    // 창 밖을 눌렀다 오면 키가 눌린 채로 남지 않게 모두 뗍니다.
    const blur = () => {
      keys.current.clear();
      refresh();
    };
    window.addEventListener("keydown", keydown);
    window.addEventListener("keyup", keyup);
    window.addEventListener("blur", blur);
    return () => {
      window.removeEventListener("keydown", keydown);
      window.removeEventListener("keyup", keyup);
      window.removeEventListener("blur", blur);
    };
  }, [onToggleSeat, refresh]);

  /** 화면 단추를 누르거나(down=true) 뗄 때 부릅니다. */
  const pressPad = useCallback(
    (dir: PadDirection, down: boolean) => {
      if (down) pad.current.add(dir);
      else pad.current.delete(dir);
      refresh();
    },
    [refresh],
  );

  return { input, pressPad };
}
