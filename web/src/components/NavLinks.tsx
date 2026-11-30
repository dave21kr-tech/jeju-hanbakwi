"use client";

// 상단 메뉴 탭(명소 · 음식 · 교통 · 역사). 지금 보고 있는 메뉴에 밑줄을 그립니다.
// 주소를 읽어야 해서(usePathname) 이 조각만 브라우저에서 그립니다.
import Link from "next/link";
import { usePathname } from "next/navigation";
import { NAV, isActiveNav } from "@/lib/topics";

export function NavLinks() {
  const pathname = usePathname();
  return (
    <nav aria-label="주 메뉴" className="no-scrollbar flex h-full gap-1 overflow-x-auto text-sm">
      {NAV.map((item) => {
        const active = isActiveNav(pathname, item.href);
        return (
          <Link
            key={item.href}
            href={item.href}
            aria-current={active ? "page" : undefined}
            className={`flex shrink-0 items-center border-b-2 px-2.5 font-semibold ${
              active ? "border-primary text-white" : "border-transparent text-white/70 hover:text-white"
            }`}
          >
            {item.label}
          </Link>
        );
      })}
    </nav>
  );
}
