"use client";

// 문서 목록의 필터 상태를 주소(?q=&category=&area=)에 둡니다.
// 주소에 두면 새로고침·뒤로 가기·링크 공유를 해도 같은 결과가 나옵니다.
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { findDocs, wikiQuery, type DocFilter } from "@/lib/wiki";
import type { WikiDocSummary } from "@/lib/wiki-types";

/** docs: 화면(app/wiki/page.tsx)이 서버에서 받아 넘겨 준 전체 문서 */
export function useDocFilter(docs: WikiDocSummary[]) {
  const params = useSearchParams();
  const router = useRouter();
  const pathname = usePathname();

  const filter: DocFilter = {
    q: params.get("q") ?? "",
    category: params.get("category") ?? "",
    area: params.get("area") ?? "",
  };

  /** 바꿀 값만 넘기면 나머지 조건은 그대로 둡니다. */
  function update(change: DocFilter) {
    router.replace(`${pathname}${wikiQuery({ ...filter, ...change })}`, { scroll: false });
  }

  // 20편 정도라 서버에 다시 묻지 않고 받은 문서에서 바로 거릅니다(입력할 때마다 기다리지 않게).
  return { filter, update, docs: findDocs(docs, filter) };
}
