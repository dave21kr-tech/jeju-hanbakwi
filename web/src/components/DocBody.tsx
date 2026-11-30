// 문서 본문: 왼쪽 고정 목차 | 오른쪽 단락 바로가기 띠 + 번호 붙은 단락 카드 + 각주.
// 관광지 문서와 주제 문서(음식 · 교통 · 역사)가 함께 씁니다. children 은 각주 아래(분류 상자 등)에 붙습니다.
import type { WikiSection } from "@/lib/wiki-types";

type Props = {
  sections: WikiSection[];
  sources: string[];
  updatedAt: string;
  children?: React.ReactNode;
};

export function DocBody({ sections, sources, updatedAt, children }: Props) {
  const toc = [...sections.map((s) => ({ id: s.id, heading: s.heading })), { id: "sources", heading: "각주" }];

  return (
    <div className="grid gap-6 md:grid-cols-[220px_1fr]">
      <aside className="space-y-4 md:sticky md:top-20 md:self-start">
        <nav aria-label="목차" className="rounded-card border border-line bg-surface p-4">
          <h2 className="mb-2 text-xs font-bold text-muted">목차</h2>
          <ol className="space-y-1.5 text-sm">
            {toc.map((item, i) => (
              <li key={item.id}>
                <a href={`#${item.id}`} className="hover:text-primary">
                  <span className="text-secondary">{i + 1}.</span> {item.heading}
                </a>
              </li>
            ))}
          </ol>
        </nav>
        <p className="px-1 text-xs text-muted">마지막 수정 {updatedAt}</p>
      </aside>

      <div className="min-w-0 space-y-4">
        <nav aria-label="단락 바로가기" className="no-scrollbar flex gap-1 overflow-x-auto border-b border-line">
          {sections.map((section) => (
            <a
              key={section.id}
              href={`#${section.id}`}
              className="shrink-0 border-b-2 border-transparent px-3 py-2 text-sm font-semibold text-muted hover:border-primary hover:text-ink"
            >
              {section.heading}
            </a>
          ))}
        </nav>

        {sections.map((section, i) => (
          <section key={section.id} id={section.id} className="scroll-mt-20 rounded-card border border-line bg-surface p-5">
            <h2 className="mb-2 text-xl font-bold">
              <span className="text-secondary">{i + 1}.</span> {section.heading}
            </h2>
            <p className="leading-relaxed">{section.body}</p>
          </section>
        ))}

        <section id="sources" className="scroll-mt-20 rounded-card border border-line bg-surface p-5">
          <h2 className="mb-2 text-xl font-bold">
            <span className="text-secondary">{sections.length + 1}.</span> 각주
          </h2>
          <ol className="list-decimal space-y-1 pl-5 text-sm text-muted">
            {sources.map((source) => (
              <li key={source}>{source}</li>
            ))}
          </ol>
        </section>

        {children}
      </div>
    </div>
  );
}
