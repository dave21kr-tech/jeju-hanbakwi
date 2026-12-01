"use client";

// 내 돌하르방. 매 장면 입력을 읽어 stepPlayer(순수 함수)로 다음 자리를 구하고,
// 카메라도 같은 만큼 옮겨 하르방을 따라가게 합니다(마우스로 돌린 각도는 그대로 둔 채).
import { useFrame } from "@react-three/fiber";
import { useRef, type RefObject } from "react";
import type { Group, Vector3 } from "three";
import type { GameMap } from "@/lib/hareubang/maps";
import { stepPlayer, type MoveInput, type PlayerState } from "@/lib/hareubang/movement";
import { HareubangBody } from "./Hareubang";

/** OrbitControls(makeDefault) 에서 여기서 쓰는 것만 */
interface Controls {
  target: Vector3;
  getAzimuthalAngle(): number;
  update(): void;
}

/** 카메라가 바라보는 높이: 하르방 얼굴쯤 */
const LOOK_HEIGHT = 1.4;

interface Props {
  map: GameMap;
  inputRef: RefObject<MoveInput>;
  stateRef: RefObject<PlayerState | null>;
  seated: boolean;
}

export function LocalPlayer({ map, inputRef, stateRef, seated }: Props) {
  const group = useRef<Group>(null);
  const placed = useRef(false);
  // 카메라와 OrbitControls 는 매 장면 useFrame 이 넘겨주는 것을 씁니다(훅이 돌려준 값을 고치지 않으려고).
  useFrame(({ camera, controls: rawControls }, delta) => {
    const controls = rawControls as unknown as Controls | null;
    const current = stateRef.current;
    const body = group.current;
    if (!current || !body || !controls) return;

    if (!placed.current) {
      // 처음 한 번: 하르방 등 뒤에서 바라보도록 카메라를 놓습니다.
      placed.current = true;
      controls.target.set(current.x, LOOK_HEIGHT, current.z);
      camera.position.set(current.x - Math.sin(current.yaw) * 7, 4, current.z - Math.cos(current.yaw) * 7);
    }

    // 탭을 오래 비웠다 돌아오면 delta 가 커서 순간 이동하므로 0.1초로 막습니다.
    const next = stepPlayer({ ...current, seated }, inputRef.current, controls.getAzimuthalAngle(), Math.min(delta, 0.1), map);
    const dx = next.x - current.x;
    const dz = next.z - current.z;
    stateRef.current = next;

    body.position.set(next.x, 0, next.z);
    body.rotation.y = next.yaw;
    controls.target.x += dx;
    controls.target.z += dz;
    camera.position.x += dx;
    camera.position.z += dz;
    controls.update();
  });

  return (
    <group ref={group}>
      <HareubangBody color="#ffffff" label="나 · You" seated={seated} />
    </group>
  );
}
