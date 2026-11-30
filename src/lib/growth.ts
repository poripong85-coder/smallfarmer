/*
 * 같이 자라는 식물.
 *
 * 밭의 식물은 해가 키우지만, 여기 식물은 기록이 키운다.
 * 사진을 찍고 한 줄 적을 때마다 조금씩 자란다.
 *
 * 그리고 실제 식물처럼 시든다.
 * 물을 주지 않으면 목마르고, 더 두면 잎이 처지고 빛이 바랜다.
 * 물을 주면 다시 살아난다. 실제 화분과 같다.
 *
 * 다만 키는 줄지 않는다. 진짜 식물도 시든다고 작아지지는 않는다.
 * 자란 것은 자란 것으로 두고, 시드는 것은 겉모습으로 보여준다.
 */

export type Stage =
  | "seed"
  | "sprout"
  | "seedling"
  | "grown"
  | "flower"
  | "fruit"
  | "harvest";

export interface StageInfo {
  stage: Stage;
  /** 이 단계에 들어서는 데 필요한 물방울 */
  at: number;
  label: string;
}

/** 한 단계 오를 때마다 조금씩 더 걸린다. 처음엔 금방, 나중엔 천천히. */
export const STAGES: StageInfo[] = [
  { stage: "seed", at: 0, label: "씨앗" },
  { stage: "sprout", at: 2, label: "싹" },
  { stage: "seedling", at: 5, label: "어린 포기" },
  { stage: "grown", at: 10, label: "자란 포기" },
  { stage: "flower", at: 18, label: "꽃" },
  { stage: "fruit", at: 28, label: "열매" },
  { stage: "harvest", at: 40, label: "수확" },
];

/** 기록 하나가 주는 물방울. 사진이 붙어 있으면 한 방울 더. */
export const DROPS_PER_ENTRY = 1;
export const DROPS_PER_PHOTO = 1;

export interface Growth {
  /** 모은 물방울 */
  drops: number;
  stage: Stage;
  stageLabel: string;
  /** 지금 단계가 몇 번째인지 (1부터) */
  stageIndex: number;
  /** 다음 단계. 다 자랐으면 null */
  next: StageInfo | null;
  /** 다음 단계까지 남은 물방울 */
  toNext: number;
  /** 지금 단계 안에서 얼마나 왔는지 0~1 */
  progress: number;
}

/**
 * 기록에서 물방울을 센다.
 * 기록 하나에 한 방울, 사진이 붙어 있으면 한 방울 더.
 */
export function countDrops(
  entries: { images?: unknown[] }[],
): number {
  return entries.reduce((sum, entry) => {
    const hasPhoto = (entry.images?.length ?? 0) > 0;
    return sum + DROPS_PER_ENTRY + (hasPhoto ? DROPS_PER_PHOTO : 0);
  }, 0);
}

export function growthFromDrops(drops: number): Growth {
  let index = 0;
  for (let i = 0; i < STAGES.length; i += 1) {
    if (drops >= STAGES[i].at) index = i;
  }

  const here = STAGES[index];
  const next = STAGES[index + 1] ?? null;
  const span = next ? next.at - here.at : 0;

  return {
    drops,
    stage: here.stage,
    stageLabel: here.label,
    stageIndex: index + 1,
    next,
    toNext: next ? Math.max(0, next.at - drops) : 0,
    progress: next && span > 0 ? Math.min(1, (drops - here.at) / span) : 1,
  };
}

export function growthFromEntries(entries: { images?: unknown[] }[]): Growth {
  return growthFromDrops(countDrops(entries));
}

/** 기록 하나를 더 남기면 몇 방울이 되는지 — 저장 직후에 보여주려고 */
export function dropsForEntry(hasPhoto: boolean): number {
  return DROPS_PER_ENTRY + (hasPhoto ? DROPS_PER_PHOTO : 0);
}

/* ------------------------------------------------------------------ 물과 시듦 */

export type Health = "fresh" | "thirsty" | "wilting" | "parched";

export interface HealthInfo {
  health: Health;
  /** 물 준 지 며칠 됐는지. 한 번도 안 줬으면 마지막 기록 이후. */
  daysSinceWater: number | null;
  label: string;
  note: string;
}

/** 실제 화분과 비슷한 간격으로 잡았다. */
const HEALTH_STEPS: { from: number; health: Health; label: string; note: string }[] = [
  { from: 15, health: "parched", label: "많이 시들었어요", note: "오늘 물을 흠뻑 주세요." },
  { from: 8, health: "wilting", label: "시들고 있어요", note: "잎이 처졌어요. 물을 주세요." },
  { from: 4, health: "thirsty", label: "목말라요", note: "흙이 말랐을 거예요." },
  { from: 0, health: "fresh", label: "싱싱해요", note: "잘 돌보고 계세요." },
];

interface EntryLike {
  created_at: string;
  work_type?: string | null;
  images?: unknown[];
}

function daysBetween(from: string): number {
  const then = new Date(from);
  if (Number.isNaN(then.getTime())) return 0;
  return Math.max(
    0,
    Math.floor((Date.now() - then.getTime()) / 86_400_000),
  );
}

/**
 * 물을 마지막으로 준 게 언제인지 보고 상태를 정한다.
 * 물 준 기록이 하나도 없으면 마지막 기록을 기준으로 삼는다.
 * (심고 나서 아직 물 준 적 없는 새 작물까지 시들게 할 이유는 없다)
 */
export function healthFromEntries(entries: EntryLike[]): HealthInfo {
  const watered = entries
    .filter((e) => e.work_type === "watered")
    .map((e) => e.created_at)
    .sort()
    .at(-1);

  const latest = entries
    .map((e) => e.created_at)
    .sort()
    .at(-1);

  const since = watered ?? latest;
  if (!since) {
    return {
      health: "fresh",
      daysSinceWater: null,
      label: "이제 시작이에요",
      note: "첫 기록을 남겨보세요.",
    };
  }

  const days = daysBetween(since);
  const step = HEALTH_STEPS.find((s) => days >= s.from)!;

  return {
    health: step.health,
    daysSinceWater: days,
    label: step.label,
    note: step.note,
  };
}

/** 자람과 시듦을 한 번에 */
export interface Vitality extends Growth {
  healthInfo: HealthInfo;
}

export function vitalityFromEntries(entries: EntryLike[]): Vitality {
  return {
    ...growthFromEntries(entries),
    healthInfo: healthFromEntries(entries),
  };
}
