// 챗봇 대화를 다루는 순수 함수와 자료 모양입니다. 화면 없이 테스트합니다: chat.test.ts
// 서버와 주고받는 모양은 docs/api.md "POST /wiki/chat" 과 같습니다.

export type ChatRole = "user" | "model";

export type ChatSource = { kind: "wiki" | "topic"; slug: string; title: string };

export type ChatAnswer = { answer: string; sources: ChatSource[] };

/** 화면에 쌓이는 말풍선 하나. 서버로 보내는 history 는 여기서 text·role 만 뽑습니다. */
export type ChatMessage = { role: ChatRole; text: string; sources?: ChatSource[] };

// 서버는 최근 6개만 쓰므로 그보다 많이 보낼 필요가 없습니다.
export const MAX_HISTORY = 6;
export const MAX_QUESTION = 300;

/** 지금까지의 대화를 서버에 보낼 history 로 바꿉니다. (최근 6개, 서버 글자 수 한도에 맞춰 자름) */
export function toHistory(messages: ChatMessage[]): { role: ChatRole; text: string }[] {
  return messages.slice(-MAX_HISTORY).map((m) => ({ role: m.role, text: m.text.slice(0, 1000) }));
}

/** 근거 문서로 가는 주소: 명소 → /wiki/slug, 주제 → /topics/slug */
export function sourceHref(source: ChatSource): string {
  const base = source.kind === "topic" ? "/topics" : "/wiki";
  return `${base}/${encodeURIComponent(source.slug)}`;
}

/** 보낼 수 있는 질문인지: 빈칸만 있거나 너무 길면 보내지 않습니다(서버의 422 를 미리 막음). */
export function canAsk(text: string): boolean {
  const trimmed = text.trim();
  return trimmed.length > 0 && trimmed.length <= MAX_QUESTION;
}
