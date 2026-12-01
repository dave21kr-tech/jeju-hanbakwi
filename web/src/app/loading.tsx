// 서버에서 문서를 받는 동안 보이는 화면 (Next.js 가 페이지마다 자동으로 씁니다)
import { Loading } from "@/components/States";

export default function PageLoading() {
  return <Loading />;
}
