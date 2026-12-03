// 서비스 이름과 문구를 한 곳에 모았습니다. 브랜드를 바꾸려면 여기만 고치세요.
export const BRAND = {
  name: "제주위키",
  nameAccent: "제주", // 머리글에서 감귤색으로 칠할 이름 앞부분
  tagline: "제주 여행 정보를 한곳에 모은 위키",
  // 홈 첫 줄에 크게 띄우는 한 문장: 제주에 꼭 가야 하는 이유
  pitch: "화산이 빚은 오름과 쪽빛 바다, 해녀의 숨비소리까지 — 비행기로 한 시간이면 닿는 가장 가까운 별세계, 제주.",
  description:
    "명소·음식·교통·역사까지, 제주 여행에 필요한 정보를 문서 하나씩 정리해 한곳에서 찾아볼 수 있어요.",
  searchPlaceholder: "관광지, 분류, 태그 검색",
};

// 돌하르방 힐링(3D 웹 게임) 문구. 한국을 찾는 외국인이 대상이라 영어를 함께 적습니다.
export const HAREUBANG = {
  title: "돌하르방 힐링",
  titleEn: "Hareubang Healing",
  intro: "제주를 지키는 돌하르방이 되어 숲과 바다 소리를 들으며 쉬어 가세요.",
  introEn: "Become a Dol Hareubang, Jeju's stone guardian, and rest to the sounds of the forest and the sea.",
  chooseMap: "어디에 서 있을까요? · Where will you stand?",
  togetherNote: "같은 맵에 들어온 사람들의 돌하르방이 함께 보여요. 채팅은 없어요 — 조용히 머무는 곳이에요.",
  earphoneTip: "이어폰을 끼면 소리가 나는 방향까지 들려요 🎧",
};

// 제주위키 챗봇 문구. 답은 서버가 위키 문서로만 만듭니다.
export const CHAT = {
  title: "제주위키 챗봇",
  intro: "제주위키 문서를 읽고 답하는 AI 챗봇이에요. 문서에 없는 곳은 지어내지 않아요.",
  placeholder: "제주 여행에 대해 물어보세요",
  examples: ["비 오는 날 갈 만한 곳?", "아이와 가기 좋은 동부 명소는?", "제주 흑돼지에 대해 알려 줘", "노을 보기 좋은 곳은?"],
  emptyTitle: "무엇이든 물어보세요",
  emptyHint: "아래 예시를 눌러도 돼요.",
  thinking: "위키 문서에서 답을 찾는 중이에요...",
  sourcesLabel: "근거 문서",
  notice: "AI 답은 틀릴 수 있어요. 근거 문서에서 꼭 확인하세요.",
};
