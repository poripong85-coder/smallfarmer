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
