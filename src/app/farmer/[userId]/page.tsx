import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import BottomNav from "@/components/BottomNav";
import PlantArt from "@/components/PlantArt";
import EntryCard from "@/components/EntryCard";
import FollowButton from "@/components/FollowButton";
import { createClient, getSessionUser } from "@/lib/supabase/server";
import { ENTRY_SELECT, mapEntry } from "@/lib/entries";
import { fetchFollowCounts } from "@/lib/follows";
import { characterOf } from "@/lib/characters";
import { vitalityFromEntries } from "@/lib/growth";
import type { Crop, EntryWithDetails, User } from "@/lib/types";

type Props = { params: Promise<{ userId: string }> };

export async function generateMetadata({ params }: Props) {
  const { userId } = await params;
  const supabase = await createClient();
  const { data } = await supabase
    .from("users")
    .select("nickname")
    .eq("id", userId)
    .maybeSingle();

  return { title: data?.nickname ? `${data.nickname}님 · 작은 농사` : "작은 농사" };
}

/**
 * 다른 농부의 농장.
 * 공개한 일지와 그 일지가 달린 작물만 보인다.
 * 비공개 기록은 RLS 가 막으므로 여기에 올라오지 않는다.
 */
export default async function FarmerPage({ params }: Props) {
  const me = await getSessionUser();
  if (!me) redirect("/login");

  const { userId } = await params;
  if (userId === me.id) redirect("/home");

  const supabase = await createClient();

  const { data: farmer } = await supabase
    .from("users")
    .select("id, nickname, region")
    .eq("id", userId)
    .maybeSingle<Pick<User, "id" | "nickname" | "region">>();

  if (!farmer) notFound();

  const [counts, { data: rows }] = await Promise.all([
    fetchFollowCounts(supabase, userId, me.id),
    supabase
      .from("entries")
      .select(ENTRY_SELECT)
      .eq("user_id", userId)
      .eq("visibility", "public")
      .order("created_at", { ascending: false })
      .limit(30),
  ]);

  const entries: EntryWithDetails[] = (rows ?? []).map((row) =>
    mapEntry(row as Parameters<typeof mapEntry>[0], me.id),
  );

  // 공개 일지가 달린 작물만 줄에 세운다.
  const seen = new Set<string>();
  const crops: Crop[] = [];
  for (const entry of entries) {
    if (entry.crop && !seen.has(entry.crop.id)) {
      seen.add(entry.crop.id);
      crops.push({
        id: entry.crop.id,
        farm_id: "",
        crop_name: entry.crop.crop_name,
        cover_image_url: null,
        planted_at: entry.crop.planted_at,
        memo: null,
        status: "growing",
        created_at: "",
      });
    }
  }

  // 공개된 일지만 보이니, 친구의 상태도 그만큼만 가늠한다.
  const friends = crops.map((crop) => {
    const mine = entries
      .filter((entry) => entry.crop?.id === crop.id)
      .map((entry) => ({
        created_at: entry.created_at,
        work_type: entry.work_type,
        images: entry.images,
      }));
    const vitality = vitalityFromEntries(mine);
    return {
      crop,
      stage: vitality.stage,
      health: vitality.healthInfo.health,
    };
  });

  return (
    <>
      <main className="page">
        <header className="patch stitched p-5 text-moss-700">
          <div className="flex items-center gap-4">
            <span className="gingham sticker tilt-a flex h-[64px] w-[64px] shrink-0 items-center justify-center bg-moss-100 text-moss-700 text-2xl font-bold">
              {(farmer.nickname ?? "농").slice(0, 1)}
            </span>

            <div className="min-w-0 flex-1">
              <h1 className="truncate text-xl font-bold text-ink-900">
                {farmer.nickname ?? "농부"}님
              </h1>
              {farmer.region && (
                <p className="text-base text-ink-700">{farmer.region}</p>
              )}
            </div>

            <FollowButton
              farmerId={farmer.id}
              initialFollowing={counts.isFollowing}
            />
          </div>

          <dl className="mt-5 flex gap-2 text-center">
            <div
              className="flex-1 bg-paper-200 px-2 py-2.5"
              style={{ borderRadius: "var(--radius-patch-sm)" }}
            >
              <dt className="text-xs text-ink-700">공개한 일지</dt>
              <dd className="handwritten text-lg text-ink-900">
                {entries.length}개
              </dd>
            </div>
            <div
              className="flex-1 bg-paper-200 px-2 py-2.5"
              style={{ borderRadius: "var(--radius-patch-sm)" }}
            >
              <dt className="text-xs text-ink-700">팔로워</dt>
              <dd className="handwritten text-lg text-ink-900">
                {counts.followers}
              </dd>
            </div>
            <div
              className="flex-1 bg-paper-200 px-2 py-2.5"
              style={{ borderRadius: "var(--radius-patch-sm)" }}
            >
              <dt className="text-xs text-ink-700">팔로잉</dt>
              <dd className="handwritten text-lg text-ink-900">
                {counts.following}
              </dd>
            </div>
          </dl>
        </header>

        {friends.length > 0 && (
          <section className="mt-5">
            <h2 className="handwritten mb-2 text-lg text-ink-900">
              이 밭의 친구들
            </h2>
            <ul className="-mx-5 flex gap-2 overflow-x-auto px-5 pb-1">
              {friends.map((friend) => (
                <li key={friend.crop.id} className="shrink-0">
                  <Link
                    href={`/crop/${friend.crop.id}`}
                    className="flex w-[84px] flex-col items-center"
                  >
                    <PlantArt
                      stage={friend.stage}
                      health={friend.health}
                      cropName={friend.crop.crop_name}
                      character={characterOf(friend.crop.crop_name)}
                      className="h-[76px] w-[76px]"
                    />
                    <span className="-mt-1 truncate text-sm font-bold text-ink-900">
                      {friend.crop.crop_name}
                    </span>
                    <span className="handwritten text-xs text-clay-600">
                      {characterOf(friend.crop.crop_name).title}
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
          </section>
        )}

        <section className="mt-7">
          <h2 className="handwritten mb-3 text-xl text-ink-900">
            {farmer.nickname ?? "농부"}님의 일지
          </h2>

          {entries.length === 0 ? (
            <div className="card text-center">
              <p className="text-lg font-bold text-ink-900">
                아직 공개한 일지가 없어요.
              </p>
            </div>
          ) : (
            <ul className="space-y-4">
              {entries.map((entry) => (
                <li key={entry.id}>
                  <EntryCard entry={entry} showCrop showReaction />
                </li>
              ))}
            </ul>
          )}
        </section>
      </main>
      <BottomNav />
    </>
  );
}
