// 문서 위쪽의 앞·뒤 문서 이동 띠 (aniilog 도감 상세 구성): ‹ #001 이전 | 문서 002 | 다음 #003 ›
import Link from "next/link";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { docNumber } from "@/lib/wiki";
import type { WikiDoc } from "@/lib/wiki-types";

type Props = { current: WikiDoc; prev: WikiDoc | null; next: WikiDoc | null };

export function PrevNextBar({ current, prev, next }: Props) {
  return (
    <nav aria-label="앞뒤 문서" className="grid grid-cols-3 items-center rounded-card bg-ink px-3 py-2.5 text-sm text-white">
      <div>
        {prev && (
          <Link href={`/wiki/${prev.slug}`} className="inline-flex items-center gap-1 hover:text-primary">
            <ChevronLeft size={16} aria-hidden="true" />
            <span className="text-white/60">#{docNumber(prev.no)}</span>
            <span className="hidden font-semibold sm:inline">{prev.title}</span>
            <span className="sr-only">이전 문서</span>
          </Link>
        )}
      </div>
      <p className="text-center text-white/70">
        문서 <strong className="text-white">{docNumber(current.no)}</strong>
      </p>
      <div className="text-right">
        {next && (
          <Link href={`/wiki/${next.slug}`} className="inline-flex items-center gap-1 hover:text-primary">
            <span className="sr-only">다음 문서</span>
            <span className="hidden font-semibold sm:inline">{next.title}</span>
            <span className="text-white/60">#{docNumber(next.no)}</span>
            <ChevronRight size={16} aria-hidden="true" />
          </Link>
        )}
      </div>
    </nav>
  );
}
