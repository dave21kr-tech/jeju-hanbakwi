// 로딩 · 빈 결과 · 오류 — 모든 화면이 같은 모양으로 상태를 보여 주도록 모았습니다.
import { CloudOff, Loader2, SearchX } from "lucide-react";

export function Loading({ text = "불러오는 중이에요..." }: { text?: string }) {
  return (
    <div role="status" className="flex items-center justify-center gap-2 py-16 text-muted">
      <Loader2 className="animate-spin" size={20} aria-hidden="true" />
      {text}
    </div>
  );
}

export function Empty({ title, hint, children }: { title: string; hint?: string; children?: React.ReactNode }) {
  return (
    <div className="flex flex-col items-center gap-2 py-16 text-center">
      <SearchX size={32} className="text-muted" aria-hidden="true" />
      <p className="font-semibold">{title}</p>
      {hint && <p className="text-sm text-muted">{hint}</p>}
      {children}
    </div>
  );
}

/** 서버가 꺼져 있거나 응답하지 못할 때. onRetry 를 넘기면 "다시 시도" 단추가 나옵니다. */
export function ErrorState({ title = "서버에 연결할 수 없어요", hint, onRetry }: { title?: string; hint?: string; onRetry?: () => void }) {
  return (
    <div role="alert" className="flex flex-col items-center gap-2 py-16 text-center">
      <CloudOff size={32} className="text-muted" aria-hidden="true" />
      <p className="font-semibold">{title}</p>
      {hint && <p className="text-sm text-muted">{hint}</p>}
      {onRetry && (
        <button type="button" onClick={onRetry} className="mt-2 rounded-pill bg-ink px-4 py-2 text-sm font-semibold text-white hover:bg-primary">
          다시 시도
        </button>
      )}
    </div>
  );
}
