import Link from "next/link";
import { redirect } from "next/navigation";
import BottomNav from "@/components/BottomNav";
import EntryCard from "@/components/EntryCard";
import { createClient, getSessionUser } from "@/lib/supabase/server";
import { fetchFeed } from "@/lib/entries";
import { fetchFollowingIds } from "@/lib/follows";

export const metadata = { title: "친구농장 · 작은 농사" };

type Props = { searchParams: Promise<{ tab?: string }> };

/**
 * 친구농장.
 *
 * 팔로잉 — 내가 팔로우한 농장의 일지만 모인다.
 * 둘러보기 — 공개된 일지 전부. 여기서 새 농장을 찾아 팔로우한다.
 */
export default async function FeedPage({ searchParams }: Props) {
  const user = await getSessionUser();
  if (!user) redirect("/login");

  const { tab } = await searchParams;
  const supabase = await createClient();
  const followingIds = await fetchFollowingIds(supabase, user.id);

  // 아직 아무도 팔로우하지 않았다면 둘러보기부터 보여준다.
  const browsing = tab === "browse" || followingIds.length === 0;
  const entries = await fetchFeed(
    supabase,
    user.id,
    30,
    browsing ? undefined : followingIds,
  );

  return (
    <>
      <main className="page">
        <h1 className="page-title">친구농장</h1>

        <nav className="mt-4 flex gap-2" aria-label="피드 고르기">
          <Link
            href="/feed"
            aria-current={!browsing ? "page" : undefined}
            className={`chip flex-1 ${!browsing ? "chip-on" : ""}`}
          >
            팔로잉 {followingIds.length > 0 && `(${followingIds.length})`}
          </Link>
          <Link
            href="/feed?tab=browse"
            aria-current={browsing ? "page" : undefined}
            className={`chip flex-1 ${browsing ? "chip-on" : ""}`}
          >
            둘러보기
          </Link>
        </nav>

        <p className="mt-3 mb-6 text-base text-ink-700">
          {browsing
            ? "마음에 드는 농장을 팔로우하면 팔로잉에 모여요."
            : "팔로우한 농장의 일지예요."}
        </p>

        {entries.length === 0 ? (
          <div className="card text-center">
            <p className="text-lg font-bold text-ink-900">
              {browsing
                ? "아직 공개된 일지가 없어요."
                : "팔로우한 농장의 새 일지가 없어요."}
            </p>
            <p className="mt-2 text-base text-ink-700">
              {browsing
                ? "기록을 남길 때 ‘다른 사람에게도 보여주기’를 켜면 여기에 함께 보여요."
                : "둘러보기에서 새 농장을 찾아보세요."}
            </p>
            {!browsing && (
              <Link href="/feed?tab=browse" className="btn-secondary mt-5">
                둘러보기
              </Link>
            )}
          </div>
        ) : (
          <ul className="space-y-4">
            {entries.map((entry) => (
              <li key={entry.id}>
                <EntryCard entry={entry} showAuthor showCrop showReaction />
              </li>
            ))}
          </ul>
        )}
      </main>
      <BottomNav />
    </>
  );
}
