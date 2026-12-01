// 문서 화면. 여러 사이트에서 배치만 빌려 왔습니다.
//  - aniilog: 빵가루 길 → 앞뒤 문서 띠 → 큰 그림 | 이름·배지·개요 → 왼쪽 고정 패널 | 오른쪽 탭 띠 + 내용 카드
//  - 나무위키: 번호 붙은 목차(1. 개요), 인포박스, 각주(출처), 맨 아래 분류 상자
//  - 위키보이지: 단락 순서 개요 → 역사 → 가는 법 → 여행 팁
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Breadcrumb } from "@/components/Breadcrumb";
import { CategoryBadge } from "@/components/CategoryBadge";
import { DocBody } from "@/components/DocBody";
import { DocCard } from "@/components/DocCard";
import { DocImage } from "@/components/DocImage";
import { Infobox } from "@/components/Infobox";
import { PhotoCredit } from "@/components/PhotoCredit";
import { PrevNextBar } from "@/components/PrevNextBar";
import { fetchWikiDoc, fetchWikiDocs } from "@/lib/api";
import { getNeighbors, nearbyDocs, wikiQuery } from "@/lib/wiki";

export async function generateMetadata({ params }: PageProps<"/wiki/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  // 제목을 못 받아도 본문 쪽에서 오류 화면을 보여 주므로 여기서는 조용히 넘어갑니다.
  const doc = await fetchWikiDoc(slug).catch(() => null);
  return doc ? { title: doc.title, description: doc.one_liner } : { title: "제주 명소" };
}

export default async function WikiDocPage({ params }: PageProps<"/wiki/[slug]">) {
  const { slug } = await params;
  // 문서 한 편(본문)과 전체 목록(앞뒤 문서 · 근처 관광지 계산용)을 동시에 받습니다.
  const [doc, docs] = await Promise.all([fetchWikiDoc(slug), fetchWikiDocs()]);
  if (!doc) notFound(); // → app/wiki/[slug]/not-found.tsx

  const { prev, next } = getNeighbors(docs, doc.slug);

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
        <figure className="space-y-1.5">
          <DocImage imageUrl={doc.image_url} title={doc.title} category={doc.category} iconSize={72} className="aspect-4/3 w-full rounded-card md:aspect-square" />
          <PhotoCredit credit={doc.image_credit} sourceUrl={doc.image_source_url} />
        </figure>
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

      {/* 둘째 덩어리: 왼쪽 고정 목차 | 오른쪽 탭 띠 + 단락 카드 + 각주 */}
      <DocBody sections={doc.sections} sources={doc.sources} updatedAt={doc.updated_at}>
        {/* 나무위키 맨 아래의 분류 상자 */}
        <p className="rounded-card border border-line bg-sand px-4 py-3 text-sm">
          <span className="font-semibold">분류: </span>
          <Link href={`/wiki${wikiQuery({ category: doc.category })}`} className="text-secondary hover:underline">{doc.category}</Link>
          <span className="text-muted"> | </span>
          <Link href={`/wiki${wikiQuery({ area: doc.area })}`} className="text-secondary hover:underline">{doc.area}</Link>
        </p>
      </DocBody>

      <section aria-labelledby="nearby" className="space-y-4">
        <h2 id="nearby" className="text-2xl font-extrabold">근처 관광지</h2>
        <div className="grid grid-cols-2 gap-4 md:grid-cols-4">
          {nearbyDocs(docs, doc, 4).map((other) => (
            <DocCard key={other.slug} doc={other} />
          ))}
        </div>
      </section>
    </article>
  );
}
