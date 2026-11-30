// 위쪽 고정 머리글: 서비스 이름 + 메뉴 + 검색 바로가기 (aniilog 처럼 어두운 띠)
import Link from "next/link";
import { Search } from "lucide-react";
import { BRAND } from "@/lib/brand";

const MENU = [
  { href: "/", label: "홈" },
  { href: "/wiki", label: "문서 목록" },
];

export function Header() {
  return (
    <header className="sticky top-0 z-20 bg-ink text-white">
      <div className="mx-auto flex h-14 max-w-6xl items-center gap-6 px-4">
        <Link href="/" className="text-lg font-extrabold">
          {/* 이름의 첫 낱말만 감귤색으로 ("제주" 한바퀴위키) */}
          <span className="text-primary">{BRAND.name.split(" ")[0]}</span> {BRAND.name.split(" ").slice(1).join(" ")}
        </Link>
        <nav aria-label="주 메뉴" className="flex gap-4 text-sm">
          {MENU.map((item) => (
            <Link key={item.href} href={item.href} className="text-white/80 hover:text-white">
              {item.label}
            </Link>
          ))}
        </nav>
        <Link
          href="/wiki"
          aria-label="문서 검색"
          className="ml-auto flex size-9 items-center justify-center rounded-lg border border-white/20 hover:bg-white/10"
        >
          <Search size={16} aria-hidden="true" />
        </Link>
      </div>
    </header>
  );
}
