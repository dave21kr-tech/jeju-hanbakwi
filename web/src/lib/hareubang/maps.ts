// 돌하르방 힐링의 맵 두 개(곶자왈 · 해변)를 "데이터"로 적어 둔 파일입니다.
// 화면은 이 값을 읽어 그리기만 합니다. 나무 위치·소리 위치·이동 범위를 바꾸려면 여기만 고치세요.
// 3D 장면의 색은 글자·버튼 색(globals.css)과 달리 풍경 자체라서 맵마다 여기 둡니다.
// 테스트: maps.test.ts

export type MapId = "gotjawal" | "beach";

/** 소품 종류 → 모델 파일. 모두 web/public/models 에 있습니다(라이선스: models/README.txt). */
export const PROP_MODELS = {
  oak: "/models/oak_a.glb",
  pine: "/models/pine_a.glb",
  bush: "/models/bush_a.glb",
  rock: "/models/rock_b.glb",
  flowers: "/models/flowers_red.glb",
  mushroom: "/models/mushroom_red.glb",
  palm: "/models/palm_a.glb",
} as const;
export type PropKind = keyof typeof PROP_MODELS;

export const HAREUBANG_MODEL = "/models/hareubang.glb";

/**
 * 부딪히는 반지름(미터, 크기 1 기준). 나무는 줄기만 막고 잎은 지나가게 작게 잡았습니다.
 * 0 이면 밟고 지나갑니다(꽃·버섯).
 */
export const PROP_RADIUS: Record<PropKind, number> = {
  oak: 0.5,
  pine: 0.45,
  bush: 0.6,
  rock: 0.9,
  flowers: 0,
  mushroom: 0,
  palm: 0.4,
};

export interface Placement {
  kind: PropKind;
  x: number;
  z: number;
  rotation: number;
  scale: number;
}

/** 소리가 나오는 자리. 가까이 갈수록 크게 들립니다(공간 오디오). */
export interface SoundSource {
  x: number;
  z: number;
  y?: number;
}

export interface Bounds {
  minX: number;
  maxX: number;
  minZ: number;
  maxZ: number;
}

export interface GameMap {
  id: MapId;
  name: string;
  nameEn: string;
  description: string;
  descriptionEn: string;
  emoji: string;
  /** 비워 두어도 됩니다. 파일을 넣으면 다음 접속부터 재생됩니다. */
  sound: string;
  soundSources: SoundSource[];
  bounds: Bounds;
  spawn: { x: number; z: number; yaw: number };
  colors: { sky: string; fog: string; ground: string; rock: string };
  fog: { near: number; far: number };
  /** 해변이면 바다를 그립니다. 바다는 shoreZ 보다 +z 쪽입니다. */
  shoreZ?: number;
  props: Placement[];
}

/** 같은 씨앗이면 늘 같은 수열을 주는 난수(mulberry32). 새로고침해도, 다른 사람 화면에서도 나무가 같은 자리에 섭니다. */
export function seededRandom(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

interface ScatterOptions {
  seed: number;
  count: number;
  kinds: PropKind[];
  area: Bounds;
  /** 이 원 안에는 두지 않습니다(시작 자리를 비워 두려고). */
  clear?: { x: number; z: number; radius: number };
  scale?: [number, number];
}

/** 정해진 구역에 소품을 흩뿌립니다. */
export function scatter({ seed, count, kinds, area, clear, scale = [0.8, 1.2] }: ScatterOptions): Placement[] {
  const rand = seededRandom(seed);
  const result: Placement[] = [];
  // 빈 원에 자꾸 걸리면 끝없이 돌지 않도록 시도 횟수를 막아 둡니다.
  for (let tries = 0; result.length < count && tries < count * 20; tries++) {
    const x = area.minX + rand() * (area.maxX - area.minX);
    const z = area.minZ + rand() * (area.maxZ - area.minZ);
    const kind = kinds[Math.floor(rand() * kinds.length)];
    const rotation = rand() * Math.PI * 2;
    const s = scale[0] + rand() * (scale[1] - scale[0]);
    if (clear && Math.hypot(x - clear.x, z - clear.z) < clear.radius) continue;
    result.push({ kind, x, z, rotation, scale: s });
  }
  return result;
}

const GOTJAWAL_AREA: Bounds = { minX: -30, maxX: 30, minZ: -30, maxZ: 30 };
const GOTJAWAL_SPAWN = { x: 0, z: 0, yaw: 0 };
const KEEP_SPAWN_CLEAR = { x: 0, z: 0, radius: 5 };

const BEACH_SHORE_Z = 8;

export const MAPS: Record<MapId, GameMap> = {
  gotjawal: {
    id: "gotjawal",
    name: "곶자왈 숲",
    nameEn: "Gotjawal Forest",
    description: "용암 바위 위에 나무가 우거진 제주의 숲. 새소리와 나뭇잎 소리를 들어 보세요.",
    descriptionEn: "A lush Jeju forest growing over lava rocks. Listen to birds and rustling leaves.",
    emoji: "🌳",
    sound: "/sounds/forest.mp3",
    // 숲 여기저기에 새가 있는 것처럼 네 곳에서 소리를 냅니다.
    soundSources: [
      { x: -12, z: -12, y: 4 },
      { x: 14, z: -10, y: 4 },
      { x: -10, z: 14, y: 4 },
      { x: 12, z: 12, y: 4 },
    ],
    bounds: { minX: -28, maxX: 28, minZ: -28, maxZ: 28 },
    spawn: GOTJAWAL_SPAWN,
    colors: { sky: "#b9d3b0", fog: "#9fbf98", ground: "#4f6b3a", rock: "#3b3b3d" },
    fog: { near: 8, far: 45 },
    props: [
      ...scatter({ seed: 1, count: 70, kinds: ["oak", "pine", "oak"], area: GOTJAWAL_AREA, clear: KEEP_SPAWN_CLEAR, scale: [0.7, 1.3] }),
      ...scatter({ seed: 2, count: 45, kinds: ["bush", "rock", "bush"], area: GOTJAWAL_AREA, clear: KEEP_SPAWN_CLEAR, scale: [0.8, 1.6] }),
      ...scatter({ seed: 3, count: 60, kinds: ["flowers", "mushroom"], area: GOTJAWAL_AREA, clear: { x: 0, z: 0, radius: 2 } }),
    ],
  },
  beach: {
    id: "beach",
    name: "제주 바닷가",
    nameEn: "Jeju Seaside",
    description: "검은 현무암과 모래사장, 쉼 없이 밀려오는 파도. 바다를 바라보며 서 있어 보세요.",
    descriptionEn: "Black basalt, soft sand and endless waves. Stand still and watch the sea.",
    emoji: "🌊",
    sound: "/sounds/wave.mp3",
    // 파도는 물가 전체에서 들리도록 바닷가를 따라 세 곳에 둡니다.
    soundSources: [
      { x: -20, z: BEACH_SHORE_Z + 2 },
      { x: 0, z: BEACH_SHORE_Z + 2 },
      { x: 20, z: BEACH_SHORE_Z + 2 },
    ],
    // 발목까지만 들어가도록 물가에서 2m 까지 허용합니다.
    bounds: { minX: -35, maxX: 35, minZ: -28, maxZ: BEACH_SHORE_Z + 2 },
    spawn: { x: 0, z: 2, yaw: 0 }, // yaw 0 = 바다(+z) 쪽을 봅니다.
    colors: { sky: "#9fd3f0", fog: "#cfe8f5", ground: "#e8d9b5", rock: "#2b2b2e" },
    fog: { near: 30, far: 120 },
    shoreZ: BEACH_SHORE_Z,
    props: [
      // 물가의 검은 현무암
      ...scatter({ seed: 11, count: 28, kinds: ["rock"], area: { minX: -35, maxX: 35, minZ: 4, maxZ: 13 }, clear: { x: 0, z: 2, radius: 4 }, scale: [0.6, 1.8] }),
      // 뒤쪽 길가의 야자수와 덤불
      ...scatter({ seed: 12, count: 14, kinds: ["palm"], area: { minX: -35, maxX: 35, minZ: -27, maxZ: -16 } }),
      ...scatter({ seed: 13, count: 20, kinds: ["bush", "flowers"], area: { minX: -35, maxX: 35, minZ: -28, maxZ: -12 } }),
    ],
  },
};

export const MAP_LIST: GameMap[] = [MAPS.gotjawal, MAPS.beach];

export function isMapId(value: string): value is MapId {
  return Object.hasOwn(MAPS, value);
}
