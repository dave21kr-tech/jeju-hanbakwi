// 주제 문서(음식 · 교통 · 역사)를 찾는 순수 함수와 상단 메뉴 목록입니다. 테스트: topics.test.ts
import type { Topic, WikiDocSummary } from "./wiki-types";

/**
 * 상단 메뉴. 명소는 관광지 문서 목록, 나머지는 주제 문서로 갑니다.
 * 메뉴는 모든 화면 머리글에 그려지므로 서버에 묻지 않고 여기 적어 둡니다(서버가 꺼져도 메뉴는 보이게).
 * 주제를 더하면 DB(wiki_topics)와 이 목록을 함께 고칩니다.
 */
export const NAV = [
  { href: "/wiki", label: "명소" },
  { href: "/topics/food", label: "음식" },
  { href: "/topics/transport", label: "교통" },
  { href: "/topics/history", label: "역사" },
  { href: "/chat", label: "챗봇" }, // 위키 문서로 답하는 AI 챗봇
  { href: "/hareubang", label: "하르방" }, // 돌하르방 힐링(3D 게임). 주제 문서가 아니라 맨 끝에 둡니다.
];

export function getTopic(topics: Topic[], slug: string): Topic | undefined {
  return topics.find((topic) => topic.slug === slug);
}

/** 주제에 적어 둔 관련 관광지 slug 를 실제 문서로 바꿉니다. 없는 slug 는 조용히 뺍니다(화면이 죽지 않게). */
export function relatedDocs<T extends WikiDocSummary>(topic: Topic, docs: T[]): T[] {
  return topic.related.flatMap((slug) => docs.filter((doc) => doc.slug === slug));
}

/** 지금 주소가 이 메뉴에 속하는지: /wiki/manjanggul 이면 "명소"(/wiki)가 켜집니다. */
export function isActiveNav(pathname: string, href: string): boolean {
  return pathname === href || pathname.startsWith(`${href}/`);
}
