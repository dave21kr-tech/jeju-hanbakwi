// 빵가루 길(홈 / 문서 / 성산일출봉). 마지막 칸은 지금 있는 쪽이라 링크가 없습니다.
import Link from "next/link";
import { ChevronLeft } from "lucide-react";

type Crumb = { label: string; href?: string };

export function Breadcrumb({ items }: { items: Crumb[] }) {
  const back = [...items].reverse().find((item) => item.href);
  return (
    <nav aria-label="현재 위치" className="flex items-center gap-3 text-sm text-muted">
      {back?.href && (
        <Link
          href={back.href}
          aria-label={`${back.label}(으)로 돌아가기`}
          className="flex size-8 items-center justify-center rounded-lg bg-ink text-white hover:bg-primary"
        >
          <ChevronLeft size={16} aria-hidden="true" />
        </Link>
      )}
      <ol className="flex flex-wrap items-center gap-1.5">
        {items.map((item, i) => (
          <li key={item.label} className="flex items-center gap-1.5">
            {i > 0 && <span aria-hidden="true">/</span>}
            {item.href ? (
              <Link href={item.href} className="hover:text-primary">
                {item.label}
              </Link>
            ) : (
              <span aria-current="page" className="font-semibold text-ink">
                {item.label}
              </span>
            )}
          </li>
        ))}
      </ol>
    </nav>
  );
}
