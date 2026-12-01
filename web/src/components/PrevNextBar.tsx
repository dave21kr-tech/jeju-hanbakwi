// 문서 위쪽의 앞·뒤 문서 이동 띠 (aniilog 도감 상세 구성): ‹ 이전 문서 | 지금 문서 | 다음 문서 ›
import Link from "next/link";
import { ChevronLeft, ChevronRight } from "lucide-react";
import type { WikiDocSummary } from "@/lib/wiki-types";

type Props = { current: WikiDocSummary; prev: WikiDocSummary | null; next: WikiDocSummary | null };

export function PrevNextBar({ current, prev, next }: Props) {
  return (
    <nav aria-label="앞뒤 문서" className="grid grid-cols-3 items-center rounded-card bg-ink px-3 py-2.5 text-sm text-white">
      <div>
        {prev && (
          <Link href={`/wiki/${prev.slug}`} className="inline-flex items-center gap-1 hover:text-primary">
            <ChevronLeft size={16} aria-hidden="true" />
            <span className="sr-only">이전 문서 </span>
            <span className="truncate font-semibold">{prev.title}</span>
          </Link>
        )}
      </div>
      <p className="truncate text-center font-bold">{current.title}</p>
      <div className="text-right">
        {next && (
          <Link href={`/wiki/${next.slug}`} className="inline-flex items-center gap-1 hover:text-primary">
            <span className="sr-only">다음 문서 </span>
            <span className="truncate font-semibold">{next.title}</span>
            <ChevronRight size={16} aria-hidden="true" />
          </Link>
        )}
      </div>
    </nav>
  );
}
