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
 * 작물마다 다른 색 조각으로 보이게 한다.
 * 스티커 한 장씩 붙여 모은 것처럼 보이라고 이름으로 색을 고정한다.
 * (같은 작물은 언제 봐도 같은 색이어야 한다)
 *
 * 잎을 키우는 기록장이니 초록이 주인이고, 물빛과 흙빛은 가끔 섞는다.
 * 분홍은 작물에 쓰지 않는다 — 반응과 공개 표시에만 남겨둔다.
 */
const TINTS = [
  { wash: "bg-moss-50", tile: "bg-moss-100 text-moss-700", line: "text-moss-700", stitch: "stitched" },
  { wash: "bg-fern-50", tile: "bg-fern-100 text-fern-700", line: "text-fern-700", stitch: "stitched-dot" },
  { wash: "bg-butter-50", tile: "bg-butter-100 text-butter-700", line: "text-butter-700", stitch: "stitched" },
  { wash: "bg-mist-50", tile: "bg-mist-100 text-mist-600", line: "text-mist-600", stitch: "stitched-dot" },
  { wash: "bg-moss-50", tile: "bg-moss-200 text-moss-700", line: "text-moss-700", stitch: "stitched" },
  { wash: "bg-clay-50", tile: "bg-clay-100 text-clay-600", line: "text-clay-600", stitch: "stitched-dot" },
] as const;

export function cropTint(cropName: string): (typeof TINTS)[number] {
  // 한글은 코드값이 몰려 있어서 단순 합으로는 색이 치우친다. 섞어서 흩트린다.
  let h = 2166136261;
  for (let i = 0; i < cropName.length; i += 1) {
    h ^= cropName.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return TINTS[Math.abs(h) % TINTS.length];
}
