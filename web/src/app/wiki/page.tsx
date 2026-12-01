// 명소(관광지 문서 목록): 빵가루 길 → 제목·설명 → 필터 + 카드 그리드
import type { Metadata } from "next";
import { Suspense } from "react";
import { Breadcrumb } from "@/components/Breadcrumb";
import { Loading } from "@/components/States";
import { WikiList } from "@/components/WikiList";
import { fetchWikiDocs } from "@/lib/api";

export const metadata: Metadata = { title: "명소" };

export default async function WikiListPage() {
  // 서버(api)에서 받습니다. 실패하면 app/error.tsx 가 "다시 시도" 화면을 보여 줍니다.
  const docs = await fetchWikiDocs();

  return (
    <div className="space-y-6">
      <Breadcrumb items={[{ label: "홈", href: "/" }, { label: "명소" }]} />
      <header className="space-y-2">
        <h1 className="text-3xl font-extrabold md:text-4xl">제주 명소</h1>
        <p className="text-muted">관광지 {docs.length}곳을 문서 하나씩 정리했어요. 지역과 분류로 좁혀 보세요.</p>
      </header>
      {/* 주소의 ?q= 를 읽는 부분은 브라우저에서 그려지므로 Suspense 로 감쌉니다 (Next.js 권장) */}
      <Suspense fallback={<Loading />}>
        <WikiList allDocs={docs} />
      </Suspense>
    </div>
  );
}
