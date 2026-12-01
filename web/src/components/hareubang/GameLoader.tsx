"use client";

// 3D 화면은 브라우저(WebGL·오디오)에서만 돌아가므로 서버에서 미리 그리지 않고(ssr: false) 따로 불러옵니다.
// 그러면 첫 화면 다른 쪽(위키)은 3D 라이브러리를 받지 않아도 됩니다.
import dynamic from "next/dynamic";
import { Loading } from "@/components/States";
import type { MapId } from "@/lib/hareubang/maps";

const HareubangGame = dynamic(() => import("./HareubangGame").then((m) => m.HareubangGame), {
  ssr: false,
  loading: () => <Loading text="3D 화면을 준비하고 있어요..." />,
});

export function GameLoader({ mapId }: { mapId: MapId }) {
  return <HareubangGame mapId={mapId} />;
}
