"use client";

// 맵 풍경: 하늘·안개·빛, 땅, 나무·바위 같은 소품, 해변이면 바다와 물거품.
// 무엇을 어디에 둘지는 lib/hareubang/maps.ts 의 데이터를 그대로 따릅니다.
import { Clone, useGLTF } from "@react-three/drei";
import { useFrame } from "@react-three/fiber";
import { useMemo, useRef } from "react";
import { Color, Mesh, PlaneGeometry, type Material, type Object3D } from "three";
import { PROP_MODELS, type GameMap, type Placement, type PropKind } from "@/lib/hareubang/maps";

/** 회색 바위를 제주 현무암처럼 검게 물들인 복사본을 만듭니다(원본 모델은 그대로 둠). */
function basaltCopy(scene: Object3D, basalt: string): Object3D {
  const copy = scene.clone(true);
  const target = new Color(basalt);
  copy.traverse((obj) => {
    if (!(obj instanceof Mesh)) return;
    const recolor = (m: Material) => {
      const c = m.clone() as Material & { color?: Color };
      c.color?.lerp(target, 0.75); // 원래 밝고 어두운 면은 조금 남겨 입체감 유지
      return c;
    };
    obj.material = Array.isArray(obj.material) ? obj.material.map(recolor) : recolor(obj.material);
  });
  return copy;
}

function PropGroup({ kind, items, rockColor }: { kind: PropKind; items: Placement[]; rockColor: string }) {
  const { scene } = useGLTF(PROP_MODELS[kind], false);
  const source = useMemo(() => (kind === "rock" ? basaltCopy(scene, rockColor) : scene), [kind, scene, rockColor]);
  const casts = kind !== "flowers" && kind !== "mushroom";
  return (
    <>
      {items.map((p, i) => (
        <Clone key={i} object={source} position={[p.x, 0, p.z]} rotation-y={p.rotation} scale={p.scale} castShadow={casts} receiveShadow />
      ))}
    </>
  );
}

function Props({ map }: { map: GameMap }) {
  const groups = useMemo(() => {
    const byKind = new Map<PropKind, Placement[]>();
    for (const p of map.props) byKind.set(p.kind, [...(byKind.get(p.kind) ?? []), p]);
    return [...byKind.entries()];
  }, [map]);
  return (
    <>
      {groups.map(([kind, items]) => (
        <PropGroup key={kind} kind={kind} items={items} rockColor={map.colors.rock} />
      ))}
    </>
  );
}

/** 바다: 평면의 꼭짓점 높이를 사인파 몇 개로 매 장면 출렁이게 합니다. 각진 면(flatShading)이 로우폴리 풍경과 어울립니다. */
function Ocean({ shoreZ }: { shoreZ: number }) {
  const mesh = useRef<Mesh>(null);
  const geometry = useMemo(() => {
    const g = new PlaneGeometry(240, 120, 96, 48);
    g.rotateX(-Math.PI / 2);
    g.translate(0, 0, shoreZ - 1 + 60); // 물가(shoreZ) 조금 앞에서 시작해 먼바다까지
    return g;
  }, [shoreZ]);
  const base = useMemo(() => Float32Array.from(geometry.attributes.position.array), [geometry]);

  useFrame(({ clock }) => {
    const g = mesh.current?.geometry;
    if (!g) return;
    const t = clock.elapsedTime;
    const pos = g.attributes.position;
    for (let i = 0; i < pos.count; i++) {
      const x = base[i * 3];
      const z = base[i * 3 + 2];
      // 먼바다는 크게, 물가는 낮게 출렁입니다.
      const far = Math.min(1, Math.max(0.25, (z - shoreZ) / 30));
      const y = (0.22 * Math.sin(x * 0.18 + t * 0.9) + 0.14 * Math.sin(z * 0.35 - t * 1.4) + 0.06 * Math.sin((x + z) * 0.9 + t * 2.1)) * far;
      pos.setY(i, y - 0.02);
    }
    pos.needsUpdate = true;
    g.computeVertexNormals();
  });

  return (
    <mesh ref={mesh} geometry={geometry} receiveShadow>
      <meshStandardMaterial color="#2b86b5" flatShading roughness={0.3} metalness={0.1} transparent opacity={0.92} />
    </mesh>
  );
}

/** 물가를 오가는 흰 물거품 띠. 파도가 밀려왔다 빠지는 느낌을 줍니다. */
function Foam({ shoreZ }: { shoreZ: number }) {
  const mesh = useRef<Mesh>(null);
  useFrame(({ clock }) => {
    const m = mesh.current;
    if (!m) return;
    const wave = Math.sin(clock.elapsedTime * 0.8);
    m.position.z = shoreZ - 0.2 + wave * 1.2;
    (m.material as Material & { opacity: number }).opacity = 0.45 + 0.3 * (1 - Math.abs(wave));
  });
  return (
    <mesh ref={mesh} rotation-x={-Math.PI / 2} position={[0, 0.06, shoreZ]}>
      <planeGeometry args={[240, 1.4]} />
      <meshBasicMaterial color="#ffffff" transparent opacity={0.6} />
    </mesh>
  );
}

export function Scenery({ map }: { map: GameMap }) {
  const isBeach = map.shoreZ !== undefined;
  return (
    <>
      <color attach="background" args={[map.colors.sky]} />
      <fog attach="fog" args={[map.colors.fog, map.fog.near, map.fog.far]} />
      <hemisphereLight args={[map.colors.sky, map.colors.ground, isBeach ? 1.1 : 0.8]} />
      <directionalLight
        position={[15, 25, -10]}
        intensity={isBeach ? 2.2 : 1.3}
        castShadow
        shadow-mapSize={[1024, 1024]}
        shadow-camera-left={-35}
        shadow-camera-right={35}
        shadow-camera-top={35}
        shadow-camera-bottom={-35}
      />
      {/* 땅: 맵 범위보다 넓게 깔고 끝은 안개로 가립니다. 해변은 물가 조금 너머까지만 깔아야 바다가 모래에 덮이지 않습니다. */}
      <mesh rotation-x={-Math.PI / 2} position-z={isBeach ? (map.shoreZ! + 3 - 120) / 2 : 0} receiveShadow>
        <planeGeometry args={[240, isBeach ? map.shoreZ! + 3 + 120 : 240]} />
        <meshStandardMaterial color={map.colors.ground} roughness={1} />
      </mesh>
      {isBeach && (
        <>
          {/* 물에 젖어 어두운 모래 */}
          <mesh rotation-x={-Math.PI / 2} position={[0, 0.01, map.shoreZ! + 0.5]} receiveShadow>
            <planeGeometry args={[240, 4]} />
            <meshStandardMaterial color="#c9b48a" roughness={1} />
          </mesh>
          <Ocean shoreZ={map.shoreZ!} />
          <Foam shoreZ={map.shoreZ!} />
        </>
      )}
      <Props map={map} />
    </>
  );
}

for (const path of Object.values(PROP_MODELS)) useGLTF.preload(path, false);
