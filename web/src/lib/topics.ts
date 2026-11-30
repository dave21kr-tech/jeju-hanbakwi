// 주제 문서(음식 · 교통 · 역사)를 찾는 순수 함수와 상단 메뉴 목록입니다. 테스트: topics.test.ts
import sampleTopics from "./sample-topics.json";
import type { Topic, WikiDoc } from "./wiki-types";

export const TOPICS: Topic[] = sampleTopics;

/** 상단 메뉴. 명소는 관광지 문서 목록, 나머지는 주제 문서로 갑니다. */
export const NAV = [
  { href: "/wiki", label: "명소" },
  ...TOPICS.map((topic) => ({ href: `/topics/${topic.slug}`, label: topic.title })),
];

export function getTopic(topics: Topic[], slug: string): Topic | undefined {
  return topics.find((topic) => topic.slug === slug);
}

/** 주제에 적어 둔 관련 관광지 slug 를 실제 문서로 바꿉니다. 없는 slug 는 조용히 뺍니다(화면이 죽지 않게). */
export function relatedDocs(topic: Topic, docs: WikiDoc[]): WikiDoc[] {
  return topic.related.flatMap((slug) => docs.filter((doc) => doc.slug === slug));
}

/** 지금 주소가 이 메뉴에 속하는지: /wiki/manjanggul 이면 "명소"(/wiki)가 켜집니다. */
export function isActiveNav(pathname: string, href: string): boolean {
  return pathname === href || pathname.startsWith(`${href}/`);
}
