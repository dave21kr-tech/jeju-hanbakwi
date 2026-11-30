// 문서 화면. 여러 사이트에서 배치만 빌려 왔습니다.
//  - aniilog: 빵가루 길 → 앞뒤 문서 띠 → 큰 그림 | 이름·배지·개요 → 왼쪽 고정 패널 | 오른쪽 탭 띠 + 내용 카드
//  - 나무위키: 번호 붙은 목차(1. 개요), 인포박스, 각주(출처), 맨 아래 분류 상자
//  - 위키보이지: 단락 순서 개요 → 역사 → 가는 법 → 여행 팁
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Breadcrumb } from "@/components/Breadcrumb";
import { CategoryBadge } from "@/components/CategoryBadge";
import { DocCard } from "@/components/DocCard";
import { DocImage } from "@/components/DocImage";
import { Infobox } from "@/components/Infobox";
import { PrevNextBar } from "@/components/PrevNextBar";
import { DOCS, getDoc, getNeighbors, nearbyDocs, wikiQuery } from "@/lib/wiki";

// 임시 데이터의 문서는 빌드할 때 미리 만들어 둡니다.
export function generateStaticParams() {
  return DOCS.map((doc) => ({ slug: doc.slug }));
}

export async function generateMetadata({ params }: PageProps<"/wiki/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const doc = getDoc(DOCS, slug);
  return doc ? { title: doc.title, description: doc.one_liner } : { title: "없는 문서" };
}

export default async function WikiDocPage({ params }: PageProps<"/wiki/[slug]">) {
  const { slug } = await params;
  const doc = getDoc(DOCS, slug);
  if (!doc) notFound(); // → app/wiki/[slug]/not-found.tsx

  const { prev, next } = getNeighbors(DOCS, doc.slug);

  return (
    <article className="space-y-6">
      <Breadcrumb
        items={[
          { label: "홈", href: "/" },
          { label: doc.category, href: `/wiki${wikiQuery({ category: doc.category })}` },
          { label: doc.title },
        ]}
      />
      <PrevNextBar current={doc} prev={prev} next={next} />

      {/* 첫 덩어리: 큰 그림 | 이름 · 배지 · 한 줄 소개 · 인포박스 */}
      <section className="grid gap-6 md:grid-cols-2">
        <DocImage imageUrl={doc.image_url} title={doc.title} category={doc.category} no={doc.no} iconSize={72} className="aspect-4/3 w-full rounded-card md:aspect-square" />
        <div className="space-y-4">
          <p className="text-sm font-semibold text-secondary">● {doc.area} · {doc.indoor ? "실내" : "실외"}</p>
          <h1 className="text-4xl font-extrabold">{doc.title}</h1>
          <div className="flex flex-wrap items-center gap-2">
            <CategoryBadge category={doc.category} />
            {doc.tags.map((tag) => (
              <Link key={tag} href={`/wiki${wikiQuery({ q: tag })}`} className="rounded-pill bg-teal-50 px-3 py-0.5 text-xs font-medium text-secondary hover:underline">
                #{tag}
              </Link>
            ))}
          </div>
          <p className="text-lg text-muted">{doc.one_liner}</p>
          <Infobox title={doc.title} rows={doc.infobox} />
        </div>
      </section>

      {/* 둘째 덩어리: 왼쪽 고정 목차 | 오른쪽 탭 띠 + 단락 카드 */}
      <div className="grid gap-6 md:grid-cols-[220px_1fr]">
        <aside className="space-y-4 md:sticky md:top-20 md:self-start">
          <nav aria-label="목차" className="rounded-card border border-line bg-surface p-4">
            <h2 className="mb-2 text-xs font-bold text-muted">목차</h2>
            <ol className="space-y-1.5 text-sm">
              {doc.sections.map((section, i) => (
                <li key={section.id}>
                  <a href={`#${section.id}`} className="hover:text-primary">
                    <span className="text-secondary">{i + 1}.</span> {section.heading}
                  </a>
                </li>
              ))}
              <li>
                <a href="#sources" className="hover:text-primary">
                  <span className="text-secondary">{doc.sections.length + 1}.</span> 각주
                </a>
              </li>
            </ol>
          </nav>
          <p className="px-1 text-xs text-muted">마지막 수정 {doc.updated_at}</p>
        </aside>

        <div className="min-w-0 space-y-4">
          <nav aria-label="단락 바로가기" className="no-scrollbar flex gap-1 overflow-x-auto border-b border-line">
            {doc.sections.map((section) => (
              <a
                key={section.id}
                href={`#${section.id}`}
                className="shrink-0 border-b-2 border-transparent px-3 py-2 text-sm font-semibold text-muted hover:border-primary hover:text-ink"
              >
                {section.heading}
              </a>
            ))}
          </nav>

          {doc.sections.map((section, i) => (
            <section key={section.id} id={section.id} className="scroll-mt-20 rounded-card border border-line bg-surface p-5">
              <h2 className="mb-2 text-xl font-bold">
                <span className="text-secondary">{i + 1}.</span> {section.heading}
              </h2>
              <p className="leading-relaxed">{section.body}</p>
            </section>
          ))}

          <section id="sources" className="scroll-mt-20 rounded-card border border-line bg-surface p-5">
            <h2 className="mb-2 text-xl font-bold">
              <span className="text-secondary">{doc.sections.length + 1}.</span> 각주
            </h2>
            <ol className="list-decimal space-y-1 pl-5 text-sm text-muted">
              {doc.sources.map((source) => (
                <li key={source}>{source}</li>
              ))}
            </ol>
          </section>

          {/* 나무위키 맨 아래의 분류 상자 */}
          <p className="rounded-card border border-line bg-sand px-4 py-3 text-sm">
            <span className="font-semibold">분류: </span>
            <Link href={`/wiki${wikiQuery({ category: doc.category })}`} className="text-secondary hover:underline">{doc.category}</Link>
            <span className="text-muted"> | </span>
            <Link href={`/wiki${wikiQuery({ area: doc.area })}`} className="text-secondary hover:underline">{doc.area}</Link>
          </p>
        </div>
      </div>

      <section aria-labelledby="nearby" className="space-y-4">
        <h2 id="nearby" className="text-2xl font-extrabold">근처 관광지</h2>
        <div className="grid grid-cols-2 gap-4 md:grid-cols-4">
          {nearbyDocs(DOCS, doc, 4).map((other) => (
            <DocCard key={other.slug} doc={other} />
          ))}
        </div>
      </section>
    </article>
  );
}
