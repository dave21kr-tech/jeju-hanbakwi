// 돌하르방이 한 순간(dt 초) 동안 어떻게 움직이는지 계산하는 순수 함수입니다.
// 화면(useFrame)은 이 함수를 매 장면마다 부르고 결과를 그리기만 합니다. 테스트: movement.test.ts
import { PROP_RADIUS, type Bounds, type Placement } from "./maps";

export interface PlayerState {
  x: number;
  z: number;
  /** 바라보는 방향(라디안). 0 이면 +z 쪽, 모델의 rotation.y 에 그대로 넣습니다. */
  yaw: number;
  /** 자리를 잡고 앉았는지. 앉으면 움직이지 않고 카메라가 보는 쪽으로 고개만 돌립니다. */
  seated: boolean;
}

/** 앞(+1)·뒤(-1), 오른쪽(+1)·왼쪽(-1). 키보드는 -1·0·1, 화면 단추도 같은 값을 씁니다. */
export interface MoveInput {
  forward: number;
  right: number;
}

/** 돌이라 천천히 걷습니다(초당 미터). */
export const WALK_SPEED = 2.2;
/** 몸을 돌리는 빠르기(초당 라디안). */
const TURN_SPEED = 6;
/** 하르방 몸통 반지름. 소품과 부딪힐 때 씁니다. */
export const BODY_RADIUS = 0.35;

/** 각도 차이를 -π ~ π 로 맞춥니다(350° → 10° 로 돌 때 한 바퀴 돌지 않도록). */
export function angleDiff(from: number, to: number): number {
  let d = (to - from) % (Math.PI * 2);
  if (d > Math.PI) d -= Math.PI * 2;
  if (d < -Math.PI) d += Math.PI * 2;
  return d;
}

/** from 에서 to 로 최대 maxStep 만큼만 돕니다. */
export function turnToward(from: number, to: number, maxStep: number): number {
  const d = angleDiff(from, to);
  return Math.abs(d) <= maxStep ? to : from + Math.sign(d) * maxStep;
}

/**
 * 카메라가 돌아간 각도(OrbitControls 의 azimuth)로 "화면 앞쪽" 방향을 구합니다.
 * azimuth 0 이면 카메라가 +z 쪽에 있고 -z 쪽을 봅니다.
 */
export function cameraForward(azimuth: number): { x: number; z: number } {
  return { x: -Math.sin(azimuth), z: -Math.cos(azimuth) };
}

export function clampToBounds(x: number, z: number, b: Bounds): { x: number; z: number } {
  return { x: Math.min(b.maxX, Math.max(b.minX, x)), z: Math.min(b.maxZ, Math.max(b.minZ, z)) };
}

/** 나무·바위와 겹치면 바깥으로 밀어냅니다. 미끄러지듯 옆으로 비켜 가게 됩니다. */
export function pushOutOfProps(x: number, z: number, props: Placement[]): { x: number; z: number } {
  let px = x;
  let pz = z;
  for (const p of props) {
    const r = PROP_RADIUS[p.kind] * p.scale;
    if (r === 0) continue;
    const min = r + BODY_RADIUS;
    const dx = px - p.x;
    const dz = pz - p.z;
    const dist = Math.hypot(dx, dz);
    if (dist >= min) continue;
    if (dist === 0) {
      px = p.x + min; // 정확히 한가운데면 아무 쪽으로나 밀어냅니다.
      continue;
    }
    px = p.x + (dx / dist) * min;
    pz = p.z + (dz / dist) * min;
  }
  return { x: px, z: pz };
}

export interface StepWorld {
  bounds: Bounds;
  props: Placement[];
}

export function stepPlayer(
  state: PlayerState,
  input: MoveInput,
  cameraAzimuth: number,
  dt: number,
  world: StepWorld,
): PlayerState {
  const f = cameraForward(cameraAzimuth);

  if (state.seated) {
    // 앉아 있을 때는 카메라가 보는 쪽으로 천천히 고개를 돌립니다. 다른 사람도 내가 어디를 보는지 알 수 있어요.
    const lookYaw = Math.atan2(f.x, f.z);
    return { ...state, yaw: turnToward(state.yaw, lookYaw, TURN_SPEED * 0.5 * dt) };
  }

  // 화면 기준 오른쪽 = 앞 방향을 시계 방향으로 90° 돌린 것
  const r = { x: -f.z, z: f.x };
  let mx = f.x * input.forward + r.x * input.right;
  let mz = f.z * input.forward + r.z * input.right;
  const len = Math.hypot(mx, mz);
  if (len < 1e-6) return state;
  if (len > 1) {
    // 대각선으로 갈 때 더 빨라지지 않게
    mx /= len;
    mz /= len;
  }

  const moved = clampToBounds(state.x + mx * WALK_SPEED * dt, state.z + mz * WALK_SPEED * dt, world.bounds);
  const pushed = pushOutOfProps(moved.x, moved.z, world.props);
  const safe = clampToBounds(pushed.x, pushed.z, world.bounds);
  const yaw = turnToward(state.yaw, Math.atan2(mx, mz), TURN_SPEED * dt);
  return { ...state, x: safe.x, z: safe.z, yaw };
}

/** 시작 자리. 맵의 spawn 둘레에 살짝 흩어서 여러 명이 겹쳐 서지 않게 합니다. */
export function spawnState(spawn: { x: number; z: number; yaw: number }, rand: () => number = Math.random): PlayerState {
  const angle = rand() * Math.PI * 2;
  const dist = 1 + rand() * 2;
  return { x: spawn.x + Math.cos(angle) * dist, z: spawn.z + Math.sin(angle) * dist, yaw: spawn.yaw, seated: false };
}
