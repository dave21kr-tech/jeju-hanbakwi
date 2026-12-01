// 고른 맵에서 돌하르방 되기. 주소의 맵 이름을 확인하고 3D 화면(GameLoader)을 엽니다.
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { GameLoader } from "@/components/hareubang/GameLoader";
import { HAREUBANG } from "@/lib/brand";
import { isMapId, MAPS } from "@/lib/hareubang/maps";

export async function generateMetadata({ params }: PageProps<"/hareubang/[map]">): Promise<Metadata> {
  const { map } = await params;
  return { title: isMapId(map) ? `${MAPS[map].name} · ${HAREUBANG.title}` : HAREUBANG.title };
}

export default async function HareubangMapPage({ params }: PageProps<"/hareubang/[map]">) {
  const { map } = await params;
  if (!isMapId(map)) notFound();
  return <GameLoader mapId={map} />;
}
