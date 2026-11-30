// 홈 오른쪽의 분류 원: 가운데 섬 그림, 둘레에 분류 아이콘을 같은 간격으로 놓습니다. (aniilog 속성 원 구성)
// 위치 계산은 순수 함수 circlePositions 로 빼서 테스트합니다.
import Link from "next/link";
import { categoryStyle } from "./category";
import { CATEGORIES, circlePositions, wikiQuery } from "@/lib/wiki";

export function CategoryCircle() {
  const spots = circlePositions(CATEGORIES.length, 40);
  return (
    <nav aria-label="분류로 둘러보기" className="relative mx-auto aspect-square w-full max-w-sm">
      <div aria-hidden="true" className="absolute inset-[10%] rounded-full border border-dashed border-line" />
      <div
        aria-hidden="true"
        className="absolute inset-[28%] flex items-center justify-center rounded-full bg-linear-to-br from-emerald-200 via-teal-200 to-cyan-300 text-2xl font-black text-teal-900 shadow-inner"
      >
        제주
      </div>
      {CATEGORIES.map((category, i) => {
        const { Icon, dot } = categoryStyle(category);
        return (
          <Link
            key={category}
            href={`/wiki${wikiQuery({ category })}`}
            style={{ left: `${spots[i].left}%`, top: `${spots[i].top}%` }}
            className="group absolute flex -translate-x-1/2 -translate-y-1/2 flex-col items-center gap-1"
          >
            <span className={`flex size-11 items-center justify-center rounded-full text-white shadow ring-4 ring-surface transition-transform group-hover:scale-110 ${dot}`}>
              <Icon size={20} aria-hidden="true" />
            </span>
            <span className="text-xs font-medium">{category}</span>
          </Link>
        );
      })}
    </nav>
  );
}
