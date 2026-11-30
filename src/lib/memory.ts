import type { SupabaseClient } from "@supabase/supabase-js";
import { ENTRY_SELECT, mapEntry } from "@/lib/entries";
import type { EntryWithDetails } from "@/lib/types";

export interface Memory {
  /** "작년 오늘", "한 달 전 오늘" 처럼 언제인지 */
  label: string;
  entry: EntryWithDetails;
}

/** 그날을 가운데 두고 앞뒤로 며칠씩 훑는다. 딱 그날이 아니어도 괜찮다. */
const WINDOWS: { label: string; daysAgo: number; spread: number }[] = [
  { label: "작년 오늘", daysAgo: 365, spread: 3 },
  { label: "반년 전", daysAgo: 182, spread: 3 },
  { label: "석 달 전", daysAgo: 91, spread: 2 },
  { label: "한 달 전", daysAgo: 30, spread: 2 },
];

/**
 * 지난 기록 하나를 꺼내 온다.
 *
 * 일기가 이어지는 가장 큰 힘은 쌓인 것이 돌아올 때 나온다.
 * 작년 것이 없으면 반년 전, 석 달 전, 한 달 전으로 내려오며 찾는다.
 * 그래서 가입 첫 달에도 돌려줄 것이 생긴다.
 */
export async function fetchMemory(
  supabase: SupabaseClient,
  userId: string,
): Promise<Memory | null> {
  for (const window of WINDOWS) {
    const center = new Date();
    center.setDate(center.getDate() - window.daysAgo);

    const from = new Date(center);
    from.setDate(from.getDate() - window.spread);
    const to = new Date(center);
    to.setDate(to.getDate() + window.spread + 1);

    const { data, error } = await supabase
      .from("entries")
      .select(ENTRY_SELECT)
      .eq("user_id", userId)
      .gte("created_at", from.toISOString())
      .lt("created_at", to.toISOString())
      .order("created_at", { ascending: false })
      .limit(1);

    if (error) throw new Error(error.message);

    const row = (data ?? [])[0];
    if (row) {
      return {
        label: window.label,
        entry: mapEntry(row as Parameters<typeof mapEntry>[0], userId),
      };
    }
  }

  return null;
}
