// 임시 데이터(JSON). 화면은 이 파일을 쓰지 않고 서버(lib/api.ts)에서 받습니다.
// 여기 남은 이유: ① 테스트가 순수 함수를 실제와 같은 데이터로 확인하고,
// ② 서버의 api/tools/make_seed_wiki.py 가 이 JSON 으로 DB 에 넣을 SQL 을 만들기 때문입니다.
import sampleTopics from "./sample-topics.json";
import sampleWiki from "./sample-wiki.json";
import type { Topic, WikiDoc } from "./wiki-types";

export const DOCS: WikiDoc[] = sampleWiki;
export const TOPICS: Topic[] = sampleTopics;
