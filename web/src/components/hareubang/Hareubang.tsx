"use client";

// 돌하르방 한 명(모델 + 발밑 고리 + 앉았을 때 방석 + 머리 위 이름).
// 내 하르방과 다른 사람 하르방이 같이 씁니다.
import { Clone, useGLTF } from "@react-three/drei";
import { useMemo } from "react";
import { Mesh, type MeshStandardMaterial, type Object3D } from "three";
import { HAREUBANG_MODEL } from "@/lib/hareubang/maps";
import { NameTag } from "./NameTag";

/** 모델 원본 높이가 1m 라서 실제 돌하르방 크기(약 1.8m)로 키웁니다. */
const MODEL_SCALE = 1.8;
/** 모델의 얼굴이 +z 를 보지 않으면 이 값으로 맞춥니다(라디안). */
const MODEL_FACING_OFFSET = 0;

/** 현무암 질감이 아주 어두워 얼굴이 안 보이므로 색을 이만큼 밝게 곱합니다. */
const BRIGHTNESS = 2.2;

/** 밝게 만든 복사본을 모듈에서 한 번만 만들어 모든 하르방이 같이 씁니다(원본 모델은 그대로). */
let brightened: { source: Object3D; copy: Object3D } | null = null;
function brightCopy(scene: Object3D): Object3D {
  if (brightened?.source === scene) return brightened.copy;
  const copy = scene.clone(true);
  copy.traverse((obj) => {
    if (!(obj instanceof Mesh)) return;
    const m = (obj.material as MeshStandardMaterial).clone();
    m.color.multiplyScalar(BRIGHTNESS);
    obj.material = m;
  });
  brightened = { source: scene, copy };
  return copy;
}

export function HareubangBody({ color, label, seated }: { color: string; label: string; seated: boolean }) {
  // 두 번째 인자 false: 압축(Draco) 해제기를 외부에서 받아 오지 않습니다(이 모델은 압축하지 않음).
  const { scene } = useGLTF(HAREUBANG_MODEL, false);
  const model = useMemo(() => brightCopy(scene), [scene]);
  return (
    <>
      <Clone object={model} scale={MODEL_SCALE} rotation-y={MODEL_FACING_OFFSET} castShadow />
      {/* 발밑 고리: 누가 누군지 색으로 구분 */}
      <mesh rotation-x={-Math.PI / 2} position-y={0.03}>
        <ringGeometry args={[0.5, 0.62, 32]} />
        <meshBasicMaterial color={color} transparent opacity={0.85} />
      </mesh>
      {seated && (
        <mesh position-y={0.04} receiveShadow>
          <cylinderGeometry args={[0.75, 0.8, 0.08, 24]} />
          <meshStandardMaterial color="#8b5e3c" roughness={0.9} />
        </mesh>
      )}
      <NameTag text={seated ? `🪷 ${label}` : label} y={2.2} />
    </>
  );
}

useGLTF.preload(HAREUBANG_MODEL, false);
