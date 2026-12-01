// 홈 (aniilog 첫 화면 구성): 왼쪽 소개·검색·바로가기 칩·버튼 | 오른쪽 분류 원
// → 최근 수정된 문서 카드 → 둘러보기 안내 카드
import Link from "next/link";
import { BookOpen, ListTree, MapPin } from "lucide-react";
import { SearchBar } from "@/components/SearchBar";
import { Empty } from "@/components/States";
import { CategoryCircle } from "@/components/CategoryCircle";
import { DocCard } from "@/components/DocCard";
import { chip } from "@/components/ui";
import { BRAND } from "@/lib/brand";
import { fetchWikiDocs } from "@/lib/api";
import { AREAS, CATEGORIES, recentDocs, wikiQuery } from "@/lib/wiki";

const QUICK = ["해돋이", "비오는날", "아이와", "억새"]; // 자주 찾는 태그 (검색어로 넘김)

const GUIDES = [
  { href: "/wiki", Icon: BookOpen, title: "명소 전체", text: "제주 명소 문서를 한 번에 봐요." },
  { href: `/wiki${wikiQuery({ category: CATEGORIES[0] })}`, Icon: ListTree, title: "분류별", text: CATEGORIES.join(" · ") },
  { href: `/wiki${wikiQuery({ area: AREAS[0] })}`, Icon: MapPin, title: "지역별", text: AREAS.join(" · ") },
];

export default async function HomePage() {
  // 서버(api)에서 받습니다. 실패하면 app/error.tsx 가 "다시 시도" 화면을 보여 줍니다.
  const docs = await fetchWikiDocs();
  const recent = recentDocs(docs, 4);

  return (
    <div className="space-y-14">
      <section className="grid items-center gap-10 md:grid-cols-2">
        <div className="space-y-5">
          <p className="text-sm font-bold text-primary">{BRAND.name} · 제주에 꼭 가야 하는 이유</p>
          <h1 className="text-3xl font-extrabold leading-tight md:text-4xl">{BRAND.pitch}</h1>
          <p className="text-muted">{BRAND.description}</p>
          <SearchBar />
          <div className="flex flex-wrap gap-2" aria-label="자주 찾는 태그">
            {QUICK.map((tag) => (
              <Link key={tag} href={`/wiki${wikiQuery({ q: tag })}`} className={chip(false)}>
                #{tag}
              </Link>
            ))}
          </div>
          <div className="flex flex-wrap gap-3">
            <Link href="/wiki" className="rounded-pill bg-ink px-5 py-3 text-sm font-semibold text-white hover:bg-primary">
              명소 {docs.length}곳 모두 보기
            </Link>
            {recent[0] && (
              <Link
                href={`/wiki/${recent[0].slug}`}
                className="rounded-pill border border-ink px-5 py-3 text-sm font-semibold hover:border-primary hover:text-primary"
              >
                방금 고친 문서
              </Link>
            )}
          </div>
        </div>
        <CategoryCircle />
      </section>

      <section aria-labelledby="recent" className="space-y-4">
        <div className="flex items-end justify-between">
          <h2 id="recent" className="text-2xl font-extrabold">최근 수정된 문서</h2>
          <Link href="/wiki" className="text-sm text-secondary hover:underline">전체 보기</Link>
        </div>
        {recent.length === 0 ? (
          <Empty title="아직 문서가 없어요" hint="DB 에 명소 데이터를 넣으면 여기에 보여요." />
        ) : (
          <div className="grid grid-cols-2 gap-4 md:grid-cols-4">
            {recent.map((doc) => (
              <DocCard key={doc.slug} doc={doc} />
            ))}
          </div>
        )}
      </section>

      <section aria-labelledby="guides" className="space-y-4">
        <h2 id="guides" className="text-2xl font-extrabold">둘러보기</h2>
        <div className="grid gap-4 sm:grid-cols-3">
          {GUIDES.map(({ href, Icon, title, text }) => (
            <Link key={title} href={href} className="flex gap-4 rounded-card border border-line bg-surface p-5 hover:border-primary">
              <span className="flex size-11 shrink-0 items-center justify-center rounded-xl bg-sand text-primary">
                <Icon size={22} aria-hidden="true" />
              </span>
              <span>
                <span className="block font-bold">{title}</span>
                <span className="text-sm text-muted">{text}</span>
              </span>
            </Link>
          ))}
        </div>
      </section>
    </div>
  );
}
