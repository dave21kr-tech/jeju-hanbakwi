// 문서 카드: 그림 → 번호·분류 → 제목 → 지역 → 한 줄 소개. 목록·홈·근처 문서에서 함께 씁니다.
import Link from "next/link";
import { DocImage } from "./DocImage";
import { CategoryBadge } from "./CategoryBadge";
import { docNumber } from "@/lib/wiki";
import type { WikiDoc } from "@/lib/wiki-types";

export function DocCard({ doc }: { doc: WikiDoc }) {
  return (
    <Link
      href={`/wiki/${doc.slug}`}
      className="group flex flex-col overflow-hidden rounded-card border border-line bg-surface transition-shadow hover:shadow-md"
    >
      <DocImage imageUrl={doc.image_url} title={doc.title} category={doc.category} no={doc.no} className="aspect-4/3 w-full" />
      <div className="flex flex-1 flex-col gap-1.5 p-4">
        <div className="flex items-center justify-between text-xs text-muted">
          <span>번호 {docNumber(doc.no)}</span>
          <CategoryBadge category={doc.category} />
        </div>
        <h3 className="text-lg font-bold group-hover:text-primary">{doc.title}</h3>
        <p className="text-xs text-muted">{doc.area} · {doc.indoor ? "실내" : "실외"}</p>
        <p className="line-clamp-2 text-sm text-muted">{doc.one_liner}</p>
      </div>
    </Link>
  );
}
