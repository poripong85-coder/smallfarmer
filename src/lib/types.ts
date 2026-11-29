// 작은 농사 — 도메인 타입 (명세 13장 DB 구조와 1:1)

export type FarmType = "텃밭" | "주말농장" | "마당" | "베란다" | "작은밭" | "기타";
export type CropStatus = "growing" | "finished";
export type EntryType = "diary" | "question";
export type EntryVisibility = "private" | "public";
export type ReactionType = "good_job";

export type WorkType =
  | "planted"
  | "watered"
  | "fertilized"
  | "pruned"
  | "flowered"
  | "fruited"
  | "harvested"
  | "problem"
  | "etc";

export const FARM_TYPES: FarmType[] = [
  "텃밭",
  "주말농장",
  "마당",
  "베란다",
  "작은밭",
  "기타",
];

/** 작업 종류 — 명세 4장. 이모지는 타임라인에서 그대로 쓴다. */
export const WORK_TYPES: { value: WorkType; label: string; emoji: string }[] = [
  { value: "planted", label: "심었어요", emoji: "🌱" },
  { value: "watered", label: "물 줬어요", emoji: "💧" },
  { value: "fertilized", label: "비료 줬어요", emoji: "🧺" },
  { value: "pruned", label: "가지쳤어요", emoji: "✂️" },
  { value: "flowered", label: "꽃이 폈어요", emoji: "🌼" },
  { value: "fruited", label: "열매가 열렸어요", emoji: "🍅" },
  { value: "harvested", label: "수확했어요", emoji: "🧑‍🌾" },
  { value: "problem", label: "문제가 생겼어요", emoji: "😥" },
  { value: "etc", label: "기타", emoji: "📌" },
];

export function workTypeLabel(value: WorkType | null): string | null {
  return WORK_TYPES.find((w) => w.value === value)?.label ?? null;
}

export function workTypeEmoji(value: WorkType | null): string {
  return WORK_TYPES.find((w) => w.value === value)?.emoji ?? "📝";
}

export interface User {
  id: string;
  nickname: string | null;
  profile_image_url: string | null;
  region: string | null;
  created_at: string;
}

export interface Farm {
  id: string;
  user_id: string;
  name: string;
  region: string | null;
  farm_type: FarmType;
  created_at: string;
}

export interface Crop {
  id: string;
  farm_id: string;
  crop_name: string;
  cover_image_url: string | null;
  planted_at: string | null;
  memo: string | null;
  status: CropStatus;
  created_at: string;
}

export interface EntryImage {
  id: string;
  entry_id: string;
  image_url: string;
  created_at: string;
}

export interface Entry {
  id: string;
  user_id: string;
  crop_id: string | null;
  type: EntryType;
  content: string | null;
  work_type: WorkType | null;
  visibility: EntryVisibility;
  created_at: string;
}

/** AI 답변 — 명세 6장의 JSON 구조 */
export interface PossibleCause {
  name: string;
  confidence: "high" | "medium" | "low";
}

export interface AiAnswerPayload {
  summary: string;
  possible_causes: PossibleCause[];
  checks: string[];
  actions: string[];
  warning: string;
}

export interface AiAnswer extends AiAnswerPayload {
  id: string;
  entry_id: string;
  model: string | null;
  created_at: string;
}

/** 타임라인 / 피드에서 쓰는 조합 타입 */
export interface EntryWithDetails extends Entry {
  images: EntryImage[];
  ai_answer: AiAnswer | null;
  crop: Pick<Crop, "id" | "crop_name" | "planted_at"> | null;
  author: Pick<User, "id" | "nickname" | "profile_image_url"> | null;
  reaction_count: number;
  reacted_by_me: boolean;
}
