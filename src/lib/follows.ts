import type { SupabaseClient } from "@supabase/supabase-js";

/** 내가 팔로우하는 사람들의 id */
export async function fetchFollowingIds(
  supabase: SupabaseClient,
  userId: string,
): Promise<string[]> {
  const { data, error } = await supabase
    .from("follows")
    .select("following_id")
    .eq("follower_id", userId);

  if (error) throw new Error(error.message);
  return (data ?? []).map((row) => row.following_id as string);
}

export interface FollowCounts {
  followers: number;
  following: number;
  isFollowing: boolean;
}

/** 어떤 농부의 팔로워 수, 팔로잉 수, 그리고 내가 팔로우 중인지 */
export async function fetchFollowCounts(
  supabase: SupabaseClient,
  targetId: string,
  viewerId: string,
): Promise<FollowCounts> {
  const [{ count: followers }, { count: following }, { data: mine }] =
    await Promise.all([
      supabase
        .from("follows")
        .select("id", { count: "exact", head: true })
        .eq("following_id", targetId),
      supabase
        .from("follows")
        .select("id", { count: "exact", head: true })
        .eq("follower_id", targetId),
      supabase
        .from("follows")
        .select("id")
        .eq("follower_id", viewerId)
        .eq("following_id", targetId)
        .maybeSingle(),
    ]);

  return {
    followers: followers ?? 0,
    following: following ?? 0,
    isFollowing: Boolean(mine),
  };
}
