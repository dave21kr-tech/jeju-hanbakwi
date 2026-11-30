// 분류 배지: 색 동그라미 아이콘 + 분류 이름
import { categoryStyle } from "./category";

export function CategoryBadge({ category }: { category: string }) {
  const { Icon, dot } = categoryStyle(category);
  return (
    <span className="inline-flex items-center gap-1.5 rounded-pill border border-line bg-surface px-2 py-0.5 text-xs font-medium text-ink">
      <span className={`flex size-4 items-center justify-center rounded-full text-white ${dot}`}>
        <Icon size={10} aria-hidden="true" />
      </span>
      {category}
    </span>
  );
}
