import Link from "next/link";
import { redirect } from "next/navigation";
import BottomNav from "@/components/BottomNav";
import EmptyState from "@/components/EmptyState";
import EntryCard from "@/components/EntryCard";
import { createClient, getSessionUser } from "@/lib/supabase/server";
import { getOnboardingStep, onboardingPath } from "@/lib/onboarding";
import { fetchFeed, fetchRecentEntries } from "@/lib/entries";
import { cropEmoji, cropTint } from "@/lib/crops";
import { growingLabel } from "@/lib/dates";
import type { Crop } from "@/lib/types";

export const metadata = { title: "작은 농사" };

/** 04 Home — SNS 피드보다 내 농사를 먼저 보여준다 (명세 09). */
export default async function HomePage() {
  const user = await getSessionUser();
  if (!user) redirect("/login");

  const step = await getOnboardingStep();
  if (step !== "done") redirect(onboardingPath(step));

  const supabase = await createClient();

  const [{ data: profile }, { data: crops }] = await Promise.all([
    supabase.from("users").select("nickname").eq("id", user.id).maybeSingle(),
    supabase
      .from("crops")
      .select("*, farm:farms!inner(user_id)")
      .eq("farm.user_id", user.id)
      .eq("status", "growing")
      .order("created_at", { ascending: true })
      .returns<Crop[]>(),
  ]);

  const [recent, feed] = await Promise.all([
    fetchRecentEntries(supabase, user.id, 3),
    fetchFeed(supabase, user.id, 3),
  ]);

  const growing = crops ?? [];
  const nickname = profile?.nickname?.trim();

  return (
    <>
      <main className="page">
        {/* 짜놓은 들판 한 폭. 아침에 밭을 내다보는 자리다. */}
        <header className="woven-field penciled px-5 py-6">
          <div className="selvedge absolute inset-x-0 top-0 h-[5px]" aria-hidden />
          <div className="selvedge absolute inset-x-0 bottom-0 h-[5px]" aria-hidden />

          {/* 들판에 흩어둔 것들 */}
          <span aria-hidden className="absolute top-3 right-6 text-sm opacity-80">☁️</span>
          <span aria-hidden className="absolute top-9 right-16 text-xs opacity-70">🐝</span>
          <span aria-hidden className="absolute bottom-7 right-7 text-sm opacity-85">🌳</span>
          <span aria-hidden className="absolute bottom-3 right-20 text-xs opacity-85">🍄</span>
          <span aria-hidden className="absolute bottom-4 left-6 text-xs opacity-80">🌱</span>

          <p className="relative text-base font-bold text-moss-700">작은 농사</p>
          <h1 className="relative mt-1 text-2xl font-bold text-ink-900">
            안녕하세요{nickname ? `, ${nickname}님` : ""}.
          </h1>
          <p className="relative mt-1 text-base text-ink-700">
            오늘도 들러주셨네요.
          </p>
        </header>

        <section className="mt-6">
          <h2 className="mb-3 text-xl font-bold text-ink-900">오늘 우리 농장</h2>
          {growing.length === 0 ? (
            <EmptyState
              title="아직 등록한 작물이 없어요."
              description="지금 키우고 있는 작물을 하나 등록해보세요."
              ctaLabel="+ 작물 등록하기"
              ctaHref="/crop/new"
            />
          ) : (
            <ul className="space-y-2">
              {growing.map((crop) => (
                <li key={crop.id}>
                  <Link
                    href={`/crop/${crop.id}`}
                    className="patch flex min-h-[60px] items-center gap-3 px-4 py-3"
                  >
                    <span
                      aria-hidden
                      className={`flex h-11 w-11 shrink-0 items-center justify-center text-xl ${cropTint(crop.crop_name).tile}`}
                      style={{ borderRadius: "0.75rem 0.85rem 0.78rem 0.82rem" }}
                    >
                      {cropEmoji(crop.crop_name)}
                    </span>
                    <span className="flex-1 text-xl font-semibold">
                      {crop.crop_name}
                    </span>
                    <span className="text-lg text-ink-700">
                      {growingLabel(crop.planted_at)}
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </section>

        {/* 큰 CTA 두 개 — 사진 질문은 별도 탭이 아니라 여기에 둔다 (명세 11) */}
        <section className="mt-6 grid gap-3">
          <Link href="/question/new" className="btn-primary">
            📷 사진으로 물어보기
          </Link>
          <Link href="/entry/new" className="btn-secondary">
            ✏️ 오늘 농사 기록하기
          </Link>
        </section>

        <section className="mt-8">
          <h2 className="mb-3 text-xl font-bold text-ink-900">최근 기록</h2>
          {recent.length === 0 ? (
            <EmptyState
              title="아직 농사 기록이 없어요."
              description="오늘 모습을 사진으로 남겨보세요."
              ctaLabel="오늘 농사 기록하기"
              ctaHref="/entry/new"
            />
          ) : (
            <ul className="space-y-4">
              {recent.map((entry) => (
                <li key={entry.id}>
                  <EntryCard entry={entry} showCrop />
                </li>
              ))}
            </ul>
          )}
        </section>

        {feed.length > 0 && (
          <section className="mt-8">
            <div className="mb-3 flex items-baseline justify-between">
              <h2 className="text-xl font-bold text-ink-900">
                다른 사람들의 작은 농사
              </h2>
              <Link href="/feed" className="text-base font-semibold text-moss-700">
                더 보기
              </Link>
            </div>
            <ul className="space-y-4">
              {feed.map((entry) => (
                <li key={entry.id}>
                  <EntryCard entry={entry} showAuthor showCrop showReaction />
                </li>
              ))}
            </ul>
          </section>
        )}
      </main>
      <BottomNav />
    </>
  );
}
