"use client";

// 서버(api)가 꺼져 있거나 고장 났을 때 화면 전체가 죽지 않고 이 안내가 나옵니다.
// 머리글·메뉴는 그대로 남고, 본문 자리만 바뀝니다. (Next.js 규칙: 오류 화면은 브라우저 컴포넌트)
import { ErrorState } from "@/components/States";

export default function PageError({ reset }: { error: Error; reset: () => void }) {
  return <ErrorState hint="잠시 뒤 다시 시도해 주세요. 계속되면 서버가 켜져 있는지 확인해 주세요." onRetry={reset} />;
}
