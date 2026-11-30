// 아래 바닥글: 링크를 묶음(둘러보기 · 분류 · 지역)으로 나눠 보여 줍니다. (aniilog 바닥글 구성)
import Link from "next/link";
import { BRAND } from "@/lib/brand";
import { NAV } from "@/lib/topics";
import { AREAS, CATEGORIES, wikiQuery } from "@/lib/wiki";

const GROUPS = [
  { title: "둘러보기", links: [{ label: "홈", href: "/" }, ...NAV] },
  { title: "분류", links: CATEGORIES.map((c) => ({ label: c, href: `/wiki${wikiQuery({ category: c })}` })) },
  { title: "지역", links: AREAS.map((a) => ({ label: a, href: `/wiki${wikiQuery({ area: a })}` })) },
];

export function Footer() {
  return (
    <footer className="mt-12 border-t border-line bg-surface">
      <div className="mx-auto grid max-w-6xl grid-cols-3 gap-8 px-4 py-10 sm:grid-cols-4">
        <div className="col-span-3 space-y-2 sm:col-span-1">
          <p className="font-extrabold">{BRAND.name}</p>
          <p className="text-sm text-muted">{BRAND.tagline}</p>
          <p className="text-xs text-muted">지금 문서는 수업용 임시 데이터입니다.</p>
        </div>
        {GROUPS.map((group) => (
          <nav key={group.title} aria-label={group.title}>
            <h2 className="mb-2 text-sm font-bold">{group.title}</h2>
            <ul className="space-y-1.5 text-sm text-muted">
              {group.links.map((link) => (
                <li key={link.href}>
                  <Link href={link.href} className="hover:text-primary">
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
        ))}
      </div>
    </footer>
  );
}
