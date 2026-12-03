"use client";

// 챗봇 대화 상자: 말풍선 목록 + 예시 질문 + 입력창. 상태는 hooks/useChat 이 맡습니다.
import { useState } from "react";
import Link from "next/link";
import { Bot, CloudOff, Loader2, Send } from "lucide-react";
import { useChat } from "@/hooks/useChat";
import { CHAT } from "@/lib/brand";
import { MAX_QUESTION, canAsk, sourceHref, type ChatMessage } from "@/lib/chat";
import { chip } from "./ui";

export function ChatBox() {
  const { messages, pending, error, send, retry } = useChat();
  const [text, setText] = useState("");

  function ask(question: string) {
    void send(question);
    setText("");
  }

  return (
    <section className="flex flex-col gap-4 rounded-card border border-line bg-surface p-4 shadow-sm md:p-6">
      <div aria-live="polite" className="flex flex-col gap-3">
        {/* 빈 상태: 아직 아무것도 묻지 않았을 때 예시 질문을 보여 줍니다 */}
        {messages.length === 0 && !pending && (
          <div className="flex flex-col items-center gap-2 py-8 text-center">
            <Bot size={36} className="text-secondary" aria-hidden="true" />
            <p className="font-semibold">{CHAT.emptyTitle}</p>
            <p className="text-sm text-muted">{CHAT.emptyHint}</p>
            <div className="mt-2 flex flex-wrap justify-center gap-2">
              {CHAT.examples.map((example) => (
                <button key={example} type="button" className={chip(false)} onClick={() => ask(example)}>
                  {example}
                </button>
              ))}
            </div>
          </div>
        )}

        {messages.map((message, index) => (
          <Bubble key={index} message={message} />
        ))}

        {pending && (
          <div role="status" className="flex items-center gap-2 text-sm text-muted">
            <Loader2 className="animate-spin" size={18} aria-hidden="true" />
            {CHAT.thinking}
          </div>
        )}

        {error && (
          <div role="alert" className="flex flex-wrap items-center gap-2 rounded-card border border-line bg-sand p-3 text-sm">
            <CloudOff size={18} className="text-muted" aria-hidden="true" />
            <span className="flex-1">{error.text}</span>
            <button type="button" onClick={retry} className="rounded-pill bg-ink px-3 py-1.5 font-semibold text-white hover:bg-primary">
              다시 시도
            </button>
          </div>
        )}
      </div>

      <form
        onSubmit={(event) => {
          event.preventDefault();
          ask(text);
        }}
        className="flex items-center gap-2 rounded-pill border border-line bg-surface py-1.5 pl-4 pr-1.5"
      >
        <input
          value={text}
          onChange={(event) => setText(event.target.value)}
          maxLength={MAX_QUESTION}
          placeholder={CHAT.placeholder}
          aria-label="챗봇에게 질문"
          className="min-w-0 flex-1 bg-transparent py-1.5 text-sm outline-none placeholder:text-muted"
        />
        <button
          type="submit"
          disabled={pending || !canAsk(text)}
          aria-label="보내기"
          className="flex items-center gap-1 rounded-pill bg-primary px-4 py-2 text-sm font-semibold text-white hover:bg-primary-dark disabled:opacity-40"
        >
          <Send size={16} aria-hidden="true" />
          보내기
        </button>
      </form>
      <p className="text-xs text-muted">{CHAT.notice}</p>
    </section>
  );
}

/** 말풍선 하나. 내 질문은 오른쪽(감귤색), 챗봇 답은 왼쪽에 근거 문서 링크와 함께. */
function Bubble({ message }: { message: ChatMessage }) {
  if (message.role === "user") {
    return <p className="max-w-[85%] self-end rounded-card bg-primary px-4 py-2 text-white">{message.text}</p>;
  }
  return (
    <div className="max-w-[85%] self-start rounded-card border border-line bg-sand px-4 py-3">
      <p className="whitespace-pre-line">{message.text}</p>
      {message.sources && message.sources.length > 0 && (
        <div className="mt-2 flex flex-wrap items-center gap-1.5 text-sm">
          <span className="text-muted">{CHAT.sourcesLabel}:</span>
          {message.sources.map((source) => (
            <Link key={`${source.kind}:${source.slug}`} href={sourceHref(source)} className="font-semibold text-secondary hover:underline">
              {source.title}
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
