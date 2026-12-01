"use client";

// 3D 화면 위에 겹치는 안내와 단추들(맵 이름 · 함께 있는 사람 수 · 소리 · 자리 잡기 · 휴대폰 방향 단추).
import { ArrowDown, ArrowLeft, ArrowRight, ArrowUp, ChevronLeft, Volume2, VolumeX } from "lucide-react";
import Link from "next/link";
import type { PadDirection } from "@/hooks/useMoveInput";
import { HAREUBANG } from "@/lib/brand";
import type { GameMap } from "@/lib/hareubang/maps";
import type { PresenceStatus } from "@/lib/hareubang/presence";
import type { SoundStatus } from "./SpatialSound";

const PRESENCE_TEXT: Record<PresenceStatus, string> = {
  connecting: "연결하는 중...",
  online: "온라인",
  local: "이 브라우저의 다른 탭과 함께",
  offline: "혼자 머무는 중 (서버에 연결되지 않음)",
};

const SOUND_TEXT: Record<SoundStatus, string> = {
  off: "소리 켜기 · Sound on",
  loading: "소리를 불러오는 중...",
  playing: "소리 끄기 · Sound off",
  missing: "소리 파일이 아직 없어요",
};

const pill = "rounded-pill bg-ink/70 px-3 py-1.5 text-xs font-semibold text-white backdrop-blur";

interface Props {
  map: GameMap;
  peopleCount: number;
  presence: PresenceStatus;
  seated: boolean;
  onToggleSeat: () => void;
  soundOn: boolean;
  soundStatus: SoundStatus;
  onToggleSound: () => void;
  onPad: (dir: PadDirection, down: boolean) => void;
}

function PadButton({ dir, label, children, onPad }: { dir: PadDirection; label: string; children: React.ReactNode; onPad: Props["onPad"] }) {
  return (
    <button
      type="button"
      aria-label={label}
      className="flex size-12 touch-none select-none items-center justify-center rounded-card bg-ink/60 text-white active:bg-primary"
      onPointerDown={() => onPad(dir, true)}
      onPointerUp={() => onPad(dir, false)}
      onPointerLeave={() => onPad(dir, false)}
      onPointerCancel={() => onPad(dir, false)}
      onContextMenu={(e) => e.preventDefault()}
    >
      {children}
    </button>
  );
}

export function GameHud({ map, peopleCount, presence, seated, onToggleSeat, soundOn, soundStatus, onToggleSound, onPad }: Props) {
  return (
    <>
      {/* 위 왼쪽: 돌아가기 · 맵 이름 · 함께 있는 사람 */}
      <div className="pointer-events-none absolute left-3 top-3 flex flex-col items-start gap-2">
        <div className="pointer-events-auto flex items-center gap-2">
          <Link href="/hareubang" aria-label="맵 고르기로 돌아가기" className={`${pill} flex items-center hover:bg-primary`}>
            <ChevronLeft size={14} aria-hidden="true" /> 맵
          </Link>
          <span className={pill}>
            {map.emoji} {map.name}
            <span className="hidden sm:inline"> · {map.nameEn}</span>
          </span>
        </div>
        <span className={pill} aria-live="polite">
          함께 있는 하르방 {peopleCount}명 · {PRESENCE_TEXT[presence]}
        </span>
      </div>

      {/* 위 오른쪽: 소리 */}
      <div className="absolute right-3 top-3 flex flex-col items-end gap-1">
        <button
          type="button"
          onClick={onToggleSound}
          aria-pressed={soundOn}
          aria-label={SOUND_TEXT[soundStatus]}
          className={`${pill} flex items-center gap-1.5 hover:bg-primary`}
        >
          {soundOn ? <Volume2 size={14} aria-hidden="true" /> : <VolumeX size={14} aria-hidden="true" />}
          {/* 휴대폰에서는 맵 이름과 겹치지 않게 그림만 보입니다. */}
          <span className="hidden sm:inline">{SOUND_TEXT[soundStatus]}</span>
        </button>
        {soundStatus === "missing" && <span className={`${pill} max-w-48 font-normal sm:max-w-none`}>{map.sound} 에 파일을 넣으면 재생돼요</span>}
        {soundStatus === "playing" && <span className={`${pill} hidden font-normal sm:inline`}>{HAREUBANG.earphoneTip}</span>}
      </div>

      {/* 아래 왼쪽: 조작 안내(마우스·키보드) */}
      <p className={`${pill} absolute bottom-3 left-3 hidden font-normal sm:block pointer-coarse:hidden`}>
        이동 WASD · 방향키 / 시점 마우스 끌기 · 휠 / 자리 잡기 Space
      </p>

      {/* 아래 오른쪽: 자리 잡기 */}
      <button
        type="button"
        onClick={onToggleSeat}
        aria-pressed={seated}
        className={`absolute bottom-3 right-3 rounded-pill px-5 py-3 text-sm font-bold text-white shadow-lg ${
          seated ? "bg-secondary hover:bg-ink" : "bg-primary hover:bg-primary-dark"
        }`}
      >
        {seated ? "일어서기 · Stand up" : "자리 잡기 · Sit & relax"}
      </button>

      {/* 휴대폰: 방향 단추 (손가락으로 화면을 끌면 시점이 돌아갑니다) */}
      <div className="absolute bottom-3 left-3 hidden grid-cols-3 gap-1 pointer-coarse:grid">
        <span />
        <PadButton dir="forward" label="앞으로" onPad={onPad}>
          <ArrowUp aria-hidden="true" />
        </PadButton>
        <span />
        <PadButton dir="left" label="왼쪽" onPad={onPad}>
          <ArrowLeft aria-hidden="true" />
        </PadButton>
        <PadButton dir="back" label="뒤로" onPad={onPad}>
          <ArrowDown aria-hidden="true" />
        </PadButton>
        <PadButton dir="right" label="오른쪽" onPad={onPad}>
          <ArrowRight aria-hidden="true" />
        </PadButton>
      </div>
    </>
  );
}
