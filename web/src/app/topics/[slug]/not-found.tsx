// 없는 주제 주소로 들어왔을 때 (예: /topics/shopping)
import Link from "next/link";
import { Empty } from "@/components/States";

export default function TopicNotFound() {
  return (
    <Empty title="아직 없는 주제예요" hint="위쪽 메뉴에서 명소 · 음식 · 교통 · 역사를 골라 보세요.">
      <Link href="/" className="mt-2 text-sm text-secondary hover:underline">
        홈으로 가기
      </Link>
    </Empty>
  );
}
