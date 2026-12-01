"use client";

// 다른 사람들의 돌하르방. 위치는 0.1초마다 띄엄띄엄 오므로, 그 사이를 부드럽게 따라가게(보간) 그립니다.
import { useFrame } from "@react-three/fiber";
import { useRef, useState } from "react";
import type { Group } from "three";
import { turnToward } from "@/lib/hareubang/movement";
import { colorForId, shortName, type Players, type RemotePlayer } from "@/lib/hareubang/players";
import { HareubangBody } from "./Hareubang";

function RemoteHareubang({ player }: { player: RemotePlayer }) {
  const group = useRef<Group>(null);
  // 처음 나타난 자리. 그 뒤로는 useFrame 이 옮기므로 다시 정하지 않습니다.
  const [initial] = useState<[number, number, number]>(() => [player.x, 0, player.z]);

  useFrame((_, delta) => {
    const g = group.current;
    if (!g) return;
    const t = Math.min(1, delta * 8);
    g.position.x += (player.x - g.position.x) * t;
    g.position.z += (player.z - g.position.z) * t;
    g.rotation.y = turnToward(g.rotation.y, player.yaw, delta * 8);
  });

  return (
    <group ref={group} position={initial} rotation-y={player.yaw}>
      <HareubangBody color={colorForId(player.id)} label={shortName(player.id)} seated={player.seated} />
    </group>
  );
}

export function RemotePlayers({ players }: { players: Players }) {
  return (
    <>
      {Object.values(players).map((p) => (
        <RemoteHareubang key={p.id} player={p} />
      ))}
    </>
  );
}
