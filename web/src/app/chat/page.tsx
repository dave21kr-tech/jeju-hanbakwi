// 챗봇: 빵가루 길 → 제목·설명 → 대화 상자
// 질문은 서버(POST /wiki/chat)가 받아 위키 문서로만 답합니다. 이 화면은 Gemini 를 직접 부르지 않습니다.
import type { Metadata } from "next";
import { Breadcrumb } from "@/components/Breadcrumb";
import { ChatBox } from "@/components/ChatBox";
import { CHAT } from "@/lib/brand";

export const metadata: Metadata = { title: "챗봇" };

export default function ChatPage() {
  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <Breadcrumb items={[{ label: "홈", href: "/" }, { label: "챗봇" }]} />
      <header className="space-y-2">
        <h1 className="text-3xl font-extrabold md:text-4xl">{CHAT.title}</h1>
        <p className="text-muted">{CHAT.intro}</p>
      </header>
      <ChatBox />
    </div>
  );
}
