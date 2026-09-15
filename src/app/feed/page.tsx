import { redirect } from "next/navigation";
import BottomNav from "@/components/BottomNav";
import EntryCard from "@/components/EntryCard";
import { createClient, getSessionUser } from "@/lib/supabase/server";
import { fetchFeed } from "@/lib/entries";

export const metadata = { title: "농사 이야기 · 작은 농사" };

/** 10 농사 이야기 Feed — 공개 설정된 기록만 (명세 10) */
export default async function FeedPage() {
  const user = await getSessionUser();
  if (!user) redirect("/login");

  const supabase = await createClient();
  const entries = await fetchFeed(supabase, user.id, 30);

  return (
    <>
      <main className="page">
        <h1 className="page-title">농사 이야기</h1>
        <p className="mt-1 mb-6 text-lg text-soil-700">
          다른 분들이 공개한 농사 기록이에요.
        </p>

        {entries.length === 0 ? (
          <div className="card text-center">
            <p className="text-xl font-bold text-soil-900">
              아직 공개된 기록이 없어요.
            </p>
            <p className="mt-2 text-lg text-soil-700">
              기록을 남길 때 &lsquo;다른 사람에게도 보여주기&rsquo;를 켜면
              여기에 함께 보여요.
            </p>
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
