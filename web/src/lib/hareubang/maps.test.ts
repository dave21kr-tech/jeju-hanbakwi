import { describe, expect, it } from "vitest";
import { isMapId, MAP_LIST, MAPS, scatter, seededRandom } from "./maps";

describe("seededRandom · scatter", () => {
  it("같은 씨앗이면 같은 수열 (모두의 화면에서 나무가 같은 자리)", () => {
    const a = seededRandom(7);
    const b = seededRandom(7);
    expect([a(), a(), a()]).toEqual([b(), b(), b()]);
  });

  it("구역 안에, 빈 원 밖에, 정한 개수만큼", () => {
    const area = { minX: -10, maxX: 10, minZ: -10, maxZ: 10 };
    const clear = { x: 0, z: 0, radius: 3 };
    const props = scatter({ seed: 1, count: 30, kinds: ["rock"], area, clear });
    expect(props).toHaveLength(30);
    for (const p of props) {
      expect(p.x).toBeGreaterThanOrEqual(-10);
      expect(p.x).toBeLessThanOrEqual(10);
      expect(Math.hypot(p.x, p.z)).toBeGreaterThanOrEqual(3);
    }
  });

  it("빈 원이 구역을 다 덮어도 끝없이 돌지 않는다", () => {
    const area = { minX: -1, maxX: 1, minZ: -1, maxZ: 1 };
    expect(scatter({ seed: 1, count: 5, kinds: ["rock"], area, clear: { x: 0, z: 0, radius: 10 } })).toEqual([]);
  });
});

describe("MAPS", () => {
  it("맵은 곶자왈 → 해변 순서이고 소리 파일 주소가 정해져 있다", () => {
    expect(MAP_LIST.map((m) => m.id)).toEqual(["gotjawal", "beach"]);
    expect(MAPS.gotjawal.sound).toBe("/sounds/forest.mp3");
    expect(MAPS.beach.sound).toBe("/sounds/wave.mp3");
  });

  it("시작 자리는 이동 범위 안", () => {
    for (const m of MAP_LIST) {
      expect(m.spawn.x).toBeGreaterThanOrEqual(m.bounds.minX);
      expect(m.spawn.x).toBeLessThanOrEqual(m.bounds.maxX);
      expect(m.spawn.z).toBeGreaterThanOrEqual(m.bounds.minZ);
      expect(m.spawn.z).toBeLessThanOrEqual(m.bounds.maxZ);
    }
  });

  it("isMapId 는 정해진 맵만 받는다", () => {
    expect(isMapId("beach")).toBe(true);
    expect(isMapId("toString")).toBe(false);
    expect(isMapId("moon")).toBe(false);
  });
});
