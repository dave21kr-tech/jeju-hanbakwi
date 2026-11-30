// 없는 문서 주소로 들어왔을 때 (예: /wiki/없는문서)
import Link from "next/link";
import { Empty } from "@/components/States";

export default function DocNotFound() {
  return (
    <Empty title="아직 없는 문서예요" hint="주소가 틀렸거나 아직 만들지 않은 문서일 수 있어요.">
      <Link href="/wiki" className="mt-2 text-sm text-secondary hover:underline">
        명소 목록으로 가기
      </Link>
    </Empty>
  );
}
