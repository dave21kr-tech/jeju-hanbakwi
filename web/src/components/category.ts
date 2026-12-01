// 분류마다 쓰는 아이콘과 색. 분류를 더하면 lib/wiki.ts 의 CATEGORIES 와 여기를 함께 고칩니다.
import { Droplets, Flashlight, Landmark, Mountain, ScrollText, Store, Trees, WavesHorizontal, type LucideIcon } from "lucide-react";

type CategoryStyle = {
  Icon: LucideIcon;
  dot: string; // 동그란 아이콘 바탕 (홈 원, 배지)
  art: string; // 사진이 없을 때의 그라데이션 대체 그림
};

const STYLES: Record<string, CategoryStyle> = {
  오름: { Icon: Mountain, dot: "bg-emerald-600", art: "from-lime-100 to-emerald-300 text-emerald-800" },
  해변: { Icon: WavesHorizontal, dot: "bg-cyan-600", art: "from-teal-100 to-cyan-300 text-teal-700" },
  폭포: { Icon: Droplets, dot: "bg-sky-600", art: "from-sky-100 to-blue-300 text-sky-800" },
  동굴: { Icon: Flashlight, dot: "bg-stone-600", art: "from-stone-200 to-stone-400 text-stone-700" },
  숲: { Icon: Trees, dot: "bg-green-700", art: "from-green-100 to-green-300 text-green-800" },
  시장: { Icon: Store, dot: "bg-orange-500", art: "from-orange-100 to-amber-200 text-orange-700" },
  박물관: { Icon: Landmark, dot: "bg-violet-600", art: "from-violet-100 to-purple-300 text-violet-800" },
  유적: { Icon: ScrollText, dot: "bg-rose-700", art: "from-rose-100 to-rose-300 text-rose-800" },
};

// 표에 없는 분류가 와도 화면이 죽지 않게 기본값을 둡니다.
const FALLBACK: CategoryStyle = { Icon: Mountain, dot: "bg-secondary", art: "from-orange-100 to-amber-200 text-orange-700" };

export function categoryStyle(category: string): CategoryStyle {
  return STYLES[category] ?? FALLBACK;
}
