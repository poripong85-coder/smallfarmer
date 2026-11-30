import { characterOf } from "@/lib/characters";
import type { Health, Stage } from "@/lib/growth";

/*
 * 친구가 평소에 하는 말.
 *
 * 들어올 때마다 AI 를 부르면 느리고 돈도 든다.
 * 평소 인사는 여기서 고르고, 내가 쓴 일기에 답하는 말만 AI 에게 맡긴다.
 * 같은 상태에서도 날마다 조금씩 다른 말이 나오도록 날짜로 돌려 쓴다.
 */

const BY_HEALTH: Record<Health, string[]> = {
  fresh: [
    "오늘도 와주셨네요. 잘 지내고 있어요.",
    "흙이 촉촉해요. 기분이 좋아요.",
    "볕이 알맞아요. 이대로가 좋아요.",
  ],
  thirsty: [
    "흙이 좀 마른 것 같아요.",
    "슬슬 목이 말라요.",
    "물 생각이 나는 날이에요.",
  ],
  wilting: [
    "잎이 좀 처졌어요. 물 한 번만요.",
    "며칠 목말랐어요. 기운이 없네요.",
    "잎 끝이 말라가요. 와주셔서 다행이에요.",
  ],
  parched: [
    "많이 말랐어요. 오늘은 흠뻑 주세요.",
    "오래 기다렸어요. 그래도 아직 괜찮아요.",
    "기운이 많이 없어요. 물부터 주세요.",
  ],
};

const BY_STAGE: Partial<Record<Stage, string>> = {
  seed: "아직 흙 속이에요. 곧 나갈게요.",
  sprout: "방금 올라왔어요. 햇빛이 눈부셔요.",
  seedling: "잎이 늘었어요. 보이세요?",
  grown: "제법 자랐죠. 뿌리도 깊어졌어요.",
  flower: "꽃이 폈어요. 봐주세요.",
  fruit: "열매가 달렸어요. 무거워요.",
  harvest: "이제 거두셔도 돼요. 고마웠어요.",
};

/** 날마다 조금씩 다른 말이 나오게 */
function pick(lines: string[], seed: string): string {
  const day = Math.floor(Date.now() / 86_400_000);
  let h = day;
  for (let i = 0; i < seed.length; i += 1) h = (h * 31 + seed.charCodeAt(i)) >>> 0;
  return lines[h % lines.length];
}

export interface Line {
  text: string;
  /** 물이 급할 때는 말투가 달라진다 */
  urgent: boolean;
}

export function greeting(
  cropName: string,
  health: Health,
  stage: Stage,
  justGrew = false,
): Line {
  const character = characterOf(cropName);

  // 막 한 단계 올라섰으면 그 말부터 한다.
  if (justGrew && BY_STAGE[stage]) {
    return { text: BY_STAGE[stage]!, urgent: false };
  }

  // 목이 마르면 다른 말이 안 나온다.
  if (health !== "fresh") {
    return {
      text: pick(BY_HEALTH[health], cropName + character.title),
      urgent: health === "wilting" || health === "parched",
    };
  }

  // 싱싱하면 자란 이야기를 반반 섞는다.
  const stageLine = BY_STAGE[stage];
  const day = Math.floor(Date.now() / 86_400_000);
  if (stageLine && day % 2 === 0) {
    return { text: stageLine, urgent: false };
  }

  return { text: pick(BY_HEALTH.fresh, cropName), urgent: false };
}
