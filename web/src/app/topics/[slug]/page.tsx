// 주제 문서 (음식 · 교통 · 역사): 빵가루 길 → 아이콘·제목·한 줄 소개 → 목차 + 단락 카드 + 각주 → 함께 보면 좋은 명소
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Bus, ScrollText, Utensils, type LucideIcon } from "lucide-react";
import { Breadcrumb } from "@/components/Breadcrumb";
import { DocBody } from "@/components/DocBody";
import { DocCard } from "@/components/DocCard";
import { TOPICS, getTopic, relatedDocs } from "@/lib/topics";
import { DOCS } from "@/lib/wiki";

// 주제마다 머리 아이콘. 없는 주제는 두루마리 아이콘으로 대신합니다.
const ICONS: Record<string, LucideIcon> = { food: Utensils, transport: Bus, history: ScrollText };

export function generateStaticParams() {
  return TOPICS.map((topic) => ({ slug: topic.slug }));
}

export async function generateMetadata({ params }: PageProps<"/topics/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const topic = getTopic(TOPICS, slug);
  return topic ? { title: topic.title, description: topic.one_liner } : { title: "없는 문서" };
}

export default async function TopicPage({ params }: PageProps<"/topics/[slug]">) {
  const { slug } = await params;
  const topic = getTopic(TOPICS, slug);
  if (!topic) notFound(); // → app/topics/[slug]/not-found.tsx

  const Icon = ICONS[topic.slug] ?? ScrollText;
  const related = relatedDocs(topic, DOCS);

  return (
    <article className="space-y-6">
      <Breadcrumb items={[{ label: "홈", href: "/" }, { label: topic.title }]} />

      <header className="flex items-start gap-4 rounded-card bg-ink p-6 text-white">
        <span className="flex size-12 shrink-0 items-center justify-center rounded-xl bg-primary">
          <Icon size={24} aria-hidden="true" />
        </span>
        <div className="space-y-1">
          <p className="text-sm text-white/60">제주 {topic.title}</p>
          <h1 className="text-3xl font-extrabold">{topic.title}</h1>
          <p className="text-white/80">{topic.one_liner}</p>
        </div>
      </header>

      <DocBody sections={topic.sections} sources={topic.sources} updatedAt={topic.updated_at} />

      {related.length > 0 && (
        <section aria-labelledby="related" className="space-y-4">
          <h2 id="related" className="text-2xl font-extrabold">함께 보면 좋은 명소</h2>
          <div className="grid grid-cols-2 gap-4 md:grid-cols-4">
            {related.map((doc) => (
              <DocCard key={doc.slug} doc={doc} />
            ))}
          </div>
        </section>
      )}
    </article>
  );
}
