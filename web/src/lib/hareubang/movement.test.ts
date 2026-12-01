import { describe, expect, it } from "vitest";
import type { Bounds, Placement } from "./maps";
import { BODY_RADIUS, angleDiff, cameraForward, pushOutOfProps, spawnState, stepPlayer, turnToward, WALK_SPEED, type PlayerState } from "./movement";

const BIG: Bounds = { minX: -50, maxX: 50, minZ: -50, maxZ: 50 };
const world = { bounds: BIG, props: [] as Placement[] };
const start: PlayerState = { x: 0, z: 0, yaw: 0, seated: false };

describe("angleDiff · turnToward", () => {
  it("짧은 쪽으로 돈다 (350° → 10° 는 +20°)", () => {
    const deg = (d: number) => (d * Math.PI) / 180;
    expect(angleDiff(deg(350), deg(10))).toBeCloseTo(deg(20));
    expect(angleDiff(deg(10), deg(350))).toBeCloseTo(deg(-20));
  });

  it("한 번에 maxStep 보다 많이 돌지 않는다", () => {
    expect(turnToward(0, 1, 0.1)).toBeCloseTo(0.1);
    expect(turnToward(0, 0.05, 0.1)).toBe(0.05);
  });
});

describe("stepPlayer", () => {
  it("카메라가 기본 자리(azimuth 0)면 '앞'은 -z 쪽", () => {
    expect(cameraForward(0).z).toBeCloseTo(-1);
    const next = stepPlayer(start, { forward: 1, right: 0 }, 0, 1, world);
    expect(next.z).toBeCloseTo(-WALK_SPEED);
    expect(next.x).toBeCloseTo(0);
  });

  it("오른쪽은 +x 쪽", () => {
    const next = stepPlayer(start, { forward: 0, right: 1 }, 0, 1, world);
    expect(next.x).toBeCloseTo(WALK_SPEED);
  });

  it("대각선으로 가도 더 빨라지지 않는다", () => {
    const next = stepPlayer(start, { forward: 1, right: 1 }, 0, 1, world);
    expect(Math.hypot(next.x, next.z)).toBeCloseTo(WALK_SPEED);
  });

  it("입력이 없으면 그대로", () => {
    expect(stepPlayer(start, { forward: 0, right: 0 }, 0, 1, world)).toBe(start);
  });

  it("맵 밖으로 나가지 않는다", () => {
    const small = { bounds: { minX: -1, maxX: 1, minZ: -1, maxZ: 1 }, props: [] };
    const next = stepPlayer(start, { forward: 1, right: 0 }, 0, 10, small);
    expect(next.z).toBe(-1);
  });

  it("앉아 있으면 움직이지 않고 카메라가 보는 쪽으로 고개만 돌린다", () => {
    const seated = { ...start, seated: true };
    const next = stepPlayer(seated, { forward: 1, right: 0 }, 0, 0.1, world);
    expect(next.x).toBe(0);
    expect(next.z).toBe(0);
    expect(next.yaw).not.toBe(0); // azimuth 0 카메라는 -z(yaw π) 쪽을 봅니다
  });
});

describe("pushOutOfProps", () => {
  const rock: Placement = { kind: "rock", x: 0, z: 0, rotation: 0, scale: 1 };

  it("바위와 겹치면 바깥으로 밀려난다", () => {
    const p = pushOutOfProps(0.5, 0, [rock]);
    expect(p.x).toBeCloseTo(0.9 + BODY_RADIUS);
    expect(p.z).toBeCloseTo(0);
  });

  it("꽃은 밟고 지나간다", () => {
    const flowers: Placement = { ...rock, kind: "flowers" };
    expect(pushOutOfProps(0.1, 0, [flowers])).toEqual({ x: 0.1, z: 0 });
  });
});

describe("spawnState", () => {
  it("시작 자리 둘레 1~3m 안에 선다", () => {
    const s = spawnState({ x: 5, z: 5, yaw: 1 }, () => 0.5);
    const d = Math.hypot(s.x - 5, s.z - 5);
    expect(d).toBeGreaterThanOrEqual(1);
    expect(d).toBeLessThanOrEqual(3);
    expect(s.yaw).toBe(1);
    expect(s.seated).toBe(false);
  });
});
