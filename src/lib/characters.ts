/*
 * 작물마다 성격이 다른 친구가 하나씩 붙는다.
 *
 * 같은 "물 주세요" 라도 고추는 재촉하듯, 배추는 느긋하게 말한다.
 * 작물을 여럿 키울 때 각자 다른 친구로 느껴지게 하려는 것이다.
 */

export interface Character {
  /** 친구를 부르는 말 */
  title: string;
  /** 성격 한 줄 — AI 에게 말투를 알려줄 때도 쓴다 */
  trait: string;
  /** 눈 모양 */
  eyes: "round" | "dot" | "curve";
  /** 몸 색 — 포기의 색이라 다들 초록 언저리다. */
  body: string;
  /**
   * 체크무늬를 짤 실 색.
   *
   * 몸 색만으로는 열다섯이 다 비슷한 초록이라 밭에 세워 놓으면 구분이 안 됐다.
   * 그래서 작물이 제 열매에서 가져온 색으로 체크를 짰다. 토마토는 붉은 체크,
   * 가지는 보라 체크. 깅엄이 원래 그렇게 짜이는 천이다.
   */
  check: string;
}

const DEFAULT: Character = {
  title: "새싹",
  trait: "수줍고 조용하다. 말수가 적지만 다정하다.",
  eyes: "dot",
  body: "#9ec97e",
  check: "#9ab87a",
};

const CHARACTERS: Record<string, Character> = {
  고추: { title: "고추", trait: "성격이 급하고 씩씩하다. 할 말은 바로 한다.", eyes: "round", body: "#8fbf6a", check: "#cc4b2c" },
  토마토: { title: "토마토", trait: "수다스럽고 들뜬다. 자랑을 좋아한다.", eyes: "round", body: "#afc97a", check: "#e4705a" },
  배추: { title: "배추", trait: "느긋하고 넉넉하다. 서두르는 법이 없다.", eyes: "curve", body: "#bcd79b", check: "#86a85c" },
  상추: { title: "상추", trait: "부지런하고 싹싹하다. 금방 자라고 금방 기운 낸다.", eyes: "curve", body: "#a9d184", check: "#6fa84a" },
  깻잎: { title: "깻잎", trait: "향이 짙고 고집이 있다. 무뚝뚝하지만 속정이 깊다.", eyes: "dot", body: "#7fb264", check: "#45703a" },
  오이: { title: "오이", trait: "시원시원하고 솔직하다. 목이 자주 마르다.", eyes: "round", body: "#93c88a", check: "#4f9c62" },
  가지: { title: "가지", trait: "차분하고 점잖다. 말을 아낀다.", eyes: "curve", body: "#9db9a6", check: "#8a6aa8" },
  감자: { title: "감자", trait: "묵묵하고 듬직하다. 땅속 일을 혼자 해낸다.", eyes: "dot", body: "#b6bd84", check: "#b08953" },
  고구마: { title: "고구마", trait: "달큰하고 애교가 있다. 칭찬을 기다린다.", eyes: "curve", body: "#b7bc92", check: "#b5635f" },
  옥수수: { title: "옥수수", trait: "키가 크고 자부심이 있다. 의젓하다.", eyes: "round", body: "#c6cd7c", check: "#e3b645" },
  딸기: { title: "딸기", trait: "응석받이에 샘이 많다. 관심을 바란다.", eyes: "round", body: "#a6c983", check: "#e2718c" },
  호박: { title: "호박", trait: "넉살 좋고 너그럽다. 덩치값을 한다.", eyes: "curve", body: "#aecb7a", check: "#dd8c42" },
  파: { title: "파", trait: "꼿꼿하고 성실하다. 제 할 일을 한다.", eyes: "dot", body: "#8cc47e", check: "#5f9a5a" },
  마늘: { title: "마늘", trait: "단단하고 야무지다. 엄살이 없다.", eyes: "dot", body: "#b9c898", check: "#bfae8d" },
  양파: { title: "양파", trait: "속이 여러 겹이다. 가끔 울컥한다.", eyes: "curve", body: "#b2c58d", check: "#c4886a" },
};

export function characterOf(cropName: string): Character {
  return CHARACTERS[cropName.trim()] ?? DEFAULT;
}
