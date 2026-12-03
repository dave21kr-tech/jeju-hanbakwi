"use client";

// 챗봇 대화 상태: 말풍선 목록 · 답을 기다리는 중인지 · 오류.
// 서버 부르기는 lib/api.ts 의 askChat 만 씁니다. (화면에서 fetch 를 직접 부르지 않게)
import { useState } from "react";
import { askChat, ApiError } from "@/lib/api";
import { canAsk, toHistory, type ChatMessage } from "@/lib/chat";

export function useChat() {
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [pending, setPending] = useState(false);
  // 실패한 질문을 기억해 두면 "다시 시도" 로 같은 질문을 다시 보낼 수 있습니다.
  const [error, setError] = useState<{ text: string; question: string } | null>(null);

  async function send(text: string) {
    const question = text.trim();
    if (pending || !canAsk(question)) return;
    // 직전 질문이 실패했다면 답 없는 그 말풍선은 빼고 이어 갑니다. (다시 시도 · 새 질문 모두)
    const before = error ? messages.slice(0, -1) : messages;
    setMessages([...before, { role: "user", text: question }]);
    setError(null);
    setPending(true);
    try {
      const reply = await askChat(question, toHistory(before));
      setMessages((now) => [...now, { role: "model", text: reply.answer, sources: reply.sources }]);
    } catch (e) {
      const message = e instanceof ApiError ? e.message : "알 수 없는 문제가 생겼어요.";
      setError({ text: message, question });
    } finally {
      setPending(false);
    }
  }

  return { messages, pending, error, send, retry: () => error && send(error.question) };
}
