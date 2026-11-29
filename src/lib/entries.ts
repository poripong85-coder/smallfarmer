import type { SupabaseClient } from "@supabase/supabase-js";
import type { EntryWithDetails } from "@/lib/types";

/**
 * 기록 한 줄에 필요한 모든 것을 한 번에 가져온다.
 * 사진, AI 답변, 작물, 작성자, 반응.
 */
export const ENTRY_SELECT = `
  *,
  images:entry_images(*),
  ai_answers(*),
  crop:crops!entries_crop_id_fkey(id, crop_name, planted_at),
  author:users!entries_user_id_fkey(id, nickname, profile_image_url),
  reactions(user_id)
`;

interface RawEntry {
  reactions?: { user_id: string }[] | null;
  ai_answers?: Record<string, unknown>[] | null;
  images?: Record<string, unknown>[] | null;
  [key: string]: unknown;
}

/** 조회 결과를 화면에서 쓰기 좋은 모양으로 바꾼다. */
export function mapEntry(row: RawEntry, viewerId: string | null): EntryWithDetails {
  const reactions = row.reactions ?? [];
  const aiAnswers = row.ai_answers ?? [];

  const { reactions: _r, ai_answers: _a, ...rest } = row;

  return {
    ...(rest as unknown as EntryWithDetails),
    images: (row.images ?? []) as unknown as EntryWithDetails["images"],
    ai_answer: (aiAnswers[0] as unknown as EntryWithDetails["ai_answer"]) ?? null,
    reaction_count: reactions.length,
    reacted_by_me: viewerId
      ? reactions.some((r) => r.user_id === viewerId)
      : false,
  };
}

/** 작물 타임라인 — 최신 기록이 위로 (명세 08) */
export async function fetchCropEntries(
  supabase: SupabaseClient,
  cropId: string,
  viewerId: string | null,
): Promise<EntryWithDetails[]> {
  const { data, error } = await supabase
    .from("entries")
    .select(ENTRY_SELECT)
    .eq("crop_id", cropId)
    .order("created_at", { ascending: false });

  if (error) throw new Error(error.message);
  return (data ?? []).map((row) => mapEntry(row as RawEntry, viewerId));
}

/** 다른 사람들의 작은 농사 — 공개된 기록만 (명세 10) */
export async function fetchFeed(
  supabase: SupabaseClient,
  viewerId: string | null,
  limit = 30,
): Promise<EntryWithDetails[]> {
  const { data, error } = await supabase
    .from("entries")
    .select(ENTRY_SELECT)
    .eq("visibility", "public")
    .order("created_at", { ascending: false })
    .limit(limit);

  if (error) throw new Error(error.message);
  return (data ?? []).map((row) => mapEntry(row as RawEntry, viewerId));
}

/** 홈에 보여줄 내 최근 기록 (명세 09) */
export async function fetchRecentEntries(
  supabase: SupabaseClient,
  userId: string,
  limit = 3,
): Promise<EntryWithDetails[]> {
  const { data, error } = await supabase
    .from("entries")
    .select(ENTRY_SELECT)
    .eq("user_id", userId)
    .order("created_at", { ascending: false })
    .limit(limit);

  if (error) throw new Error(error.message);
  return (data ?? []).map((row) => mapEntry(row as RawEntry, userId));
}
