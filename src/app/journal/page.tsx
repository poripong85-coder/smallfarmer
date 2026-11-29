import { redirect } from "next/navigation";
import BottomNav from "@/components/BottomNav";
import EmptyState from "@/components/EmptyState";
import EntryCard from "@/components/EntryCard";
import { createClient, getSessionUser } from "@/lib/supabase/server";
import { fetchRecentEntries } from "@/lib/entries";

export const metadata = { title: "농사일지 · 작은 농사" };

/**
 * 농사일지 — 작물을 가리지 않고 내가 남긴 기록을 한자리에 모아 보여준다.
 * 작물 상세가 한 작물의 연대기라면, 여기는 밭 전체의 연대기다.
 */
export default async function JournalPage() {
  const user = await getSessionUser();
  if (!user) redirect("/login");

  const supabase = await createClient();
  const entries = await fetchRecentEntries(supabase, user.id, 50);

  return (
    <>
      <main className="page">
        <h1 className="page-title">농사일지</h1>
        <p className="mt-1 mb-6 text-lg text-ink-700">
          지금까지 남긴 기록이 {entries.length}개 쌓였어요.
        </p>

        {entries.length === 0 ? (
          <EmptyState
            title="아직 농사 기록이 없어요."
            description="오늘 모습을 사진으로 남겨보세요."
            ctaLabel="오늘 농사 기록하기"
            ctaHref="/entry/new"
          />
        ) : (
          <ul className="space-y-4">
            {entries.map((entry) => (
              <li key={entry.id}>
                <EntryCard entry={entry} showCrop />
              </li>
            ))}
          </ul>
        )}
      </main>
      <BottomNav />
    </>
  );
}
