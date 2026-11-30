"use client";

// 알약 모양 검색바. 확인(엔터)을 누르면 문서 목록 화면으로 검색어(q)를 넘깁니다.
import { useState } from "react";
import { useRouter } from "next/navigation";
import { Search } from "lucide-react";
import { BRAND } from "@/lib/brand";
import { wikiQuery } from "@/lib/wiki";

export function SearchBar({ placeholder = BRAND.searchPlaceholder }: { placeholder?: string }) {
  const [text, setText] = useState("");
  const router = useRouter();

  return (
    <form
      role="search"
      onSubmit={(event) => {
        event.preventDefault(); // 페이지 새로고침 대신 화면 안에서 이동
        router.push(`/wiki${wikiQuery({ q: text.trim() })}`);
      }}
      className="flex items-center gap-2 rounded-pill border border-line bg-surface py-1.5 pl-4 pr-1.5 shadow-sm"
    >
      <Search size={18} className="text-muted" aria-hidden="true" />
      <input
        type="search"
        value={text}
        onChange={(event) => setText(event.target.value)}
        placeholder={placeholder}
        aria-label="문서 검색"
        className="min-w-0 flex-1 bg-transparent py-1.5 text-sm outline-none placeholder:text-muted"
      />
      <button
        type="submit"
        className="rounded-pill bg-primary px-4 py-2 text-sm font-semibold text-white hover:bg-primary-dark"
      >
        검색
      </button>
    </form>
  );
}
