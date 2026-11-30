"use client";

// 문서 목록의 필터 상태를 주소(?q=&category=&area=)에 둡니다.
// 주소에 두면 새로고침·뒤로 가기·링크 공유를 해도 같은 결과가 나옵니다.
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { DOCS, findDocs, wikiQuery, type DocFilter } from "@/lib/wiki";

export function useDocFilter() {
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

  // 임시 데이터에서 거릅니다. 서버가 생기면 여기서 lib/api.ts 를 부르고 로딩·오류 상태를 더합니다.
  return { filter, update, docs: findDocs(DOCS, filter) };
}
