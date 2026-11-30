// 위쪽 고정 머리글: 서비스 이름 + 메뉴 탭 + 검색 바로가기 (aniilog 처럼 어두운 띠)
import Link from "next/link";
import { Search } from "lucide-react";
import { BRAND } from "@/lib/brand";
import { NavLinks } from "./NavLinks";

export function Header() {
  return (
    <header className="sticky top-0 z-20 bg-ink text-white">
      <div className="mx-auto flex h-14 max-w-6xl items-center gap-3 px-4 sm:gap-6">
        <Link href="/" className="shrink-0 text-lg font-extrabold">
          {/* 이름 앞부분만 감귤색으로 ("제주"위키) */}
          <span className="text-primary">{BRAND.nameAccent}</span>
          {BRAND.name.slice(BRAND.nameAccent.length)}
        </Link>
        <NavLinks />
        <Link
          href="/wiki"
          aria-label="명소 검색"
          className="ml-auto flex size-9 shrink-0 items-center justify-center rounded-lg border border-white/20 hover:bg-white/10"
        >
          <Search size={16} aria-hidden="true" />
        </Link>
      </div>
    </header>
  );
}
