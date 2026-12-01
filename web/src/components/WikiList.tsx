"use client";

// 문서 목록 본문 (aniilog 목록 구성): 왼쪽 필터 사이드바(검색 · 지역 · 분류, 개수 표시) | 오른쪽 카드 그리드
import { useDocFilter } from "@/hooks/useDocFilter";
import { DocCard } from "./DocCard";
import { Empty } from "./States";
import { categoryStyle } from "./category";
import { AREAS, CATEGORIES, countBy } from "@/lib/wiki";
import type { WikiDocSummary } from "@/lib/wiki-types";

/** allDocs: 서버에서 받은 전체 문서. 필터 옆 숫자는 거르기 전 전체 기준입니다. */
export function WikiList({ allDocs }: { allDocs: WikiDocSummary[] }) {
  const { filter, update, docs } = useDocFilter(allDocs);
  const categoryCounts = countBy(allDocs, "category", CATEGORIES);
  const areaCounts = countBy(allDocs, "area", AREAS);
  const active = Boolean(filter.q || filter.category || filter.area);

  return (
    <div className="grid gap-6 md:grid-cols-[240px_1fr]">
      <aside className="space-y-5 md:sticky md:top-20 md:self-start" aria-label="필터">
        <input
          type="search"
          // key 로 주소의 검색어가 바뀌면(홈에서 검색해 들어올 때) 입력칸을 새로 채웁니다.
          key={filter.q}
          defaultValue={filter.q}
          onKeyDown={(e) => e.key === "Enter" && update({ q: e.currentTarget.value.trim() })}
          placeholder="문서 검색 후 엔터"
          aria-label="문서 검색"
          className="w-full rounded-pill border border-line bg-surface px-4 py-2.5 text-sm outline-none focus:border-primary"
        />

        <FilterGroup
          title="지역"
          options={AREAS}
          counts={areaCounts}
          selected={filter.area ?? ""}
          onSelect={(area) => update({ area })}
        />
        <FilterGroup
          title="분류"
          options={CATEGORIES}
          counts={categoryCounts}
          selected={filter.category ?? ""}
          onSelect={(category) => update({ category })}
        />

        {active && (
          <button type="button" onClick={() => update({ q: "", category: "", area: "" })} className="text-sm text-secondary hover:underline">
            조건 모두 지우기
          </button>
        )}
      </aside>

      <section aria-live="polite" className="space-y-3">
        <p className="text-sm text-muted">
          문서 <strong className="text-ink">{docs.length}</strong>편
          {filter.q && <> · 검색어 &lsquo;{filter.q}&rsquo;</>}
        </p>
        {docs.length === 0 ? (
          <Empty title="조건에 맞는 문서가 없어요" hint="검색어를 줄이거나 다른 분류를 골라 보세요.">
            <button type="button" onClick={() => update({ q: "", category: "", area: "" })} className="mt-2 text-sm text-secondary hover:underline">
              조건 모두 지우기
            </button>
          </Empty>
        ) : (
          <div className="grid grid-cols-2 gap-4 lg:grid-cols-3">
            {docs.map((doc) => (
              <DocCard key={doc.slug} doc={doc} />
            ))}
          </div>
        )}
      </section>
    </div>
  );
}

type GroupProps = {
  title: string;
  options: string[];
  counts: Record<string, number>;
  selected: string;
  onSelect: (value: string) => void;
};

// 필터 묶음 하나. 넓은 화면은 세로 목록, 휴대폰은 가로로 줄 바꿈 되는 칩처럼 보입니다.
function FilterGroup({ title, options, counts, selected, onSelect }: GroupProps) {
  const total = Object.values(counts).reduce((a, b) => a + b, 0);
  const items = [{ value: "", label: "전체", count: total }, ...options.map((o) => ({ value: o, label: o, count: counts[o] ?? 0 }))];

  return (
    <fieldset>
      <legend className="mb-2 text-xs font-bold text-muted">{title}</legend>
      <div className="flex flex-wrap gap-1.5 md:flex-col">
        {items.map((item) => {
          const isOn = selected === item.value;
          const Icon = item.value && title === "분류" ? categoryStyle(item.value).Icon : null;
          return (
            <button
              key={item.label}
              type="button"
              aria-pressed={isOn}
              onClick={() => onSelect(item.value)}
              className={`flex items-center justify-between gap-3 rounded-lg px-3 py-2 text-sm transition-colors ${
                isOn ? "bg-ink font-semibold text-white" : "bg-surface hover:bg-sand"
              }`}
            >
              <span className="flex items-center gap-2">
                {Icon && <Icon size={14} aria-hidden="true" />}
                {item.label}
              </span>
              <span className={`text-xs ${isOn ? "text-white/70" : "text-muted"}`}>{item.count}</span>
            </button>
          );
        })}
      </div>
    </fieldset>
  );
}
