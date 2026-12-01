"use client";

// 돌하르방 힐링 게임 한 판: 3D 장면(Canvas) 위에 안내·단추(HUD)를 겹쳐 그립니다.
// 상태는 hooks 가, 계산은 lib/hareubang 의 순수 함수가 맡고 여기는 조립만 합니다.
import { OrbitControls, useProgress } from "@react-three/drei";
import { Canvas } from "@react-three/fiber";
import { Suspense, useCallback, useEffect, useRef, useState } from "react";
import { useMoveInput } from "@/hooks/useMoveInput";
import { usePresence } from "@/hooks/usePresence";
import { MAPS, type MapId } from "@/lib/hareubang/maps";
import { spawnState, type PlayerState } from "@/lib/hareubang/movement";
import { GameErrorBoundary } from "./GameErrorBoundary";
import { GameHud } from "./GameHud";
import { LocalPlayer } from "./LocalPlayer";
import { RemotePlayers } from "./RemotePlayers";
import { Scenery } from "./Scenery";
import { SpatialSound, type SoundStatus } from "./SpatialSound";

function LoadingOverlay() {
  const { active, progress } = useProgress();
  if (!active) return null;
  return (
    <div role="status" className="absolute inset-0 flex items-center justify-center bg-ink/40 text-sm font-semibold text-white">
      풍경을 불러오는 중이에요... {Math.round(progress)}%
    </div>
  );
}

export function HareubangGame({ mapId }: { mapId: MapId }) {
  const map = MAPS[mapId];
  const me = useRef<PlayerState | null>(null);
  const [seated, setSeated] = useState(false);
  const [soundOn, setSoundOn] = useState(false);
  const [soundStatus, setSoundStatus] = useState<SoundStatus>("off");

  // 시작 자리는 무작위(여러 명이 겹치지 않게)라서 화면을 그린 뒤 한 번만 정합니다.
  useEffect(() => {
    me.current = spawnState(map.spawn);
  }, [map]);

  const toggleSeat = useCallback(() => setSeated((s) => !s), []);
  const { input, pressPad } = useMoveInput(toggleSeat);
  const { players, status } = usePresence(mapId, me);

  // 앉기 상태는 다른 사람에게도 보내야 하므로 바로 내 상태에 적어 둡니다.
  useEffect(() => {
    if (me.current) me.current = { ...me.current, seated };
  }, [seated]);

  return (
    <div className="relative h-[calc(100dvh-9rem)] min-h-[420px] overflow-hidden rounded-card bg-ink">
      <GameErrorBoundary>
        <Canvas
          shadows
          dpr={[1, 2]}
          camera={{ fov: 55, near: 0.1, far: 250, position: [0, 4, -7] }}
          fallback={<p className="p-6 text-white">이 브라우저는 3D(WebGL)를 지원하지 않아요.</p>}
        >
          <Suspense fallback={null}>
            <Scenery map={map} />
            <LocalPlayer map={map} inputRef={input} stateRef={me} seated={seated} />
            <RemotePlayers players={players} />
          </Suspense>
          <OrbitControls makeDefault enablePan={false} enableDamping minDistance={3} maxDistance={16} minPolarAngle={0.35} maxPolarAngle={Math.PI * 0.47} />
          <SpatialSound map={map} enabled={soundOn} onStatus={setSoundStatus} />
        </Canvas>
        <LoadingOverlay />
      </GameErrorBoundary>
      <GameHud
        map={map}
        peopleCount={Object.keys(players).length + 1}
        presence={status}
        seated={seated}
        onToggleSeat={toggleSeat}
        soundOn={soundOn}
        soundStatus={soundStatus}
        onToggleSound={() => setSoundOn((s) => !s)}
        onPad={pressPad}
      />
    </div>
  );
}
