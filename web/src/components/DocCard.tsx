// 문서 카드: 그림 → 분류·지역 → 제목 → 한 줄 소개. 목록·홈·근처 문서·주제 문서에서 함께 씁니다.
import Link from "next/link";
import { DocImage } from "./DocImage";
import { CategoryBadge } from "./CategoryBadge";
import type { WikiDocSummary } from "@/lib/wiki-types";

export function DocCard({ doc }: { doc: WikiDocSummary }) {
  return (
    <Link
      href={`/wiki/${doc.slug}`}
      className="group flex flex-col overflow-hidden rounded-card border border-line bg-surface transition-shadow hover:shadow-md"
    >
      <DocImage imageUrl={doc.image_url} title={doc.title} category={doc.category} className="aspect-4/3 w-full" />
      <div className="flex flex-1 flex-col gap-1.5 p-4">
        <div className="flex items-center justify-between gap-2 text-xs text-muted">
          <span>{doc.area} · {doc.indoor ? "실내" : "실외"}</span>
          <CategoryBadge category={doc.category} />
        </div>
        <h3 className="text-lg font-bold group-hover:text-primary">{doc.title}</h3>
        <p className="line-clamp-2 text-sm text-muted">{doc.one_liner}</p>
      </div>
    </Link>
  );
}
