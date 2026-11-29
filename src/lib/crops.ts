// 기본 작물 목록 — 명세 3장. 직접 입력도 가능하다.

export interface CropPreset {
  name: string;
  emoji: string;
}

export const CROP_PRESETS: CropPreset[] = [
  { name: "고추", emoji: "🌶" },
  { name: "토마토", emoji: "🍅" },
  { name: "상추", emoji: "🥬" },
  { name: "배추", emoji: "🥬" },
  { name: "감자", emoji: "🥔" },
  { name: "고구마", emoji: "🍠" },
  { name: "오이", emoji: "🥒" },
  { name: "가지", emoji: "🍆" },
  { name: "깻잎", emoji: "🌿" },
  { name: "파", emoji: "🧅" },
  { name: "마늘", emoji: "🧄" },
  { name: "양파", emoji: "🧅" },
  { name: "호박", emoji: "🎃" },
  { name: "옥수수", emoji: "🌽" },
  { name: "딸기", emoji: "🍓" },
];

/** 작물 이름에 맞는 이모지. 직접 입력한 작물은 새싹으로 보여준다. */
export function cropEmoji(cropName: string): string {
  return CROP_PRESETS.find((c) => c.name === cropName)?.emoji ?? "🌱";
}

/**
 * 작물마다 다른 색 조각.
 * 스티커 한 장씩 붙여 모은 것처럼 보이게 한다.
 *
 * 색은 이름으로 해시하지 않고 하나씩 정해뒀다.
 * 해시는 한글 열다섯 낱말을 여섯 칸에 고르게 못 나눠서 두어 색이 아예 안 나왔고,
 * 무엇보다 옥수수는 노랗고 토마토는 붉은 편이 보기에 낫다.
 * 목록에 없는 작물만 이름으로 색을 고른다.
 *
 * 잎을 키우는 기록장이니 초록이 주인이고, 물빛·흙빛·볕빛을 섞는다.
 * 분홍은 작물에 쓰지 않는다 — 반응과 공개 표시에만 남겨둔다.
 */
const TINTS = {
  moss: { wash: "bg-moss-50", tile: "bg-moss-200 text-moss-700", line: "text-moss-700" },
  fern: { wash: "bg-fern-50", tile: "bg-fern-100 text-fern-700", line: "text-fern-700" },
  mist: { wash: "bg-mist-50", tile: "bg-mist-100 text-mist-600", line: "text-mist-600" },
  clay: { wash: "bg-clay-50", tile: "bg-clay-100 text-clay-600", line: "text-clay-600" },
  butter: { wash: "bg-butter-50", tile: "bg-butter-100 text-butter-700", line: "text-butter-700" },
} as const;

type TintName = keyof typeof TINTS;

/** 기본 작물은 제 색을 따라간다. */
const CROP_TINTS: Record<string, TintName> = {
  고추: "fern",
  오이: "fern",
  파: "fern",
  상추: "moss",
  깻잎: "moss",
  호박: "moss",
  배추: "mist",
  가지: "mist",
  토마토: "clay",
  고구마: "clay",
  딸기: "clay",
  감자: "butter",
  마늘: "butter",
  양파: "butter",
  옥수수: "butter",
};

const FALLBACK: TintName[] = ["moss", "fern", "mist", "clay", "butter"];

export function cropTint(cropName: string): (typeof TINTS)[TintName] {
  const named = CROP_TINTS[cropName.trim()];
  if (named) return TINTS[named];

  // 직접 입력한 작물은 이름으로 고르되, 같은 이름은 늘 같은 색이 되게 한다.
  let h = 0;
  for (let i = 0; i < cropName.length; i += 1) {
    h = Math.imul(h ^ cropName.charCodeAt(i), 2654435761);
    h = (h << 13) | (h >>> 19);
  }
  h ^= h >>> 16;
  return TINTS[FALLBACK[Math.abs(h) % FALLBACK.length]];
}
