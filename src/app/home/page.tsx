import Link from "next/link";
import { redirect } from "next/navigation";
import BottomNav from "@/components/BottomNav";
import CropStrip from "@/components/CropStrip";
import EmptyState from "@/components/EmptyState";
import EntryCard from "@/components/EntryCard";
import MemoryCard from "@/components/MemoryCard";
import { Bee, Cloud, Tree } from "@/components/art";
import { createClient, getSessionUser } from "@/lib/supabase/server";
import { getOnboardingStep, onboardingPath } from "@/lib/onboarding";
import { fetchRecentEntries } from "@/lib/entries";
import { fetchMemory } from "@/lib/memory";
import { vitalityFromEntries } from "@/lib/growth";
import type { CropState } from "@/components/CropStrip";
import type { Crop, Farm } from "@/lib/types";

export const metadata = { title: "작은 농사" };

/**
 * 홈 — 내 피드.
 * 게시글이 아니라 작물일지가 올라온다. 일지는 작물마다 따로 쌓이고,
 * 여기서는 작물을 가리지 않고 최근 것부터 흘러나온다.
 * 맨 위 줄에서 작물을 누르면 그 작물의 일지만 모아 볼 수 있다.
 */
export default async function HomePage() {
  const user = await getSessionUser();
  if (!user) redirect("/login");

  const step = await getOnboardingStep();
  if (step !== "done") redirect(onboardingPath(step));

  const supabase = await createClient();

  const [{ data: profile }, { data: farm }, { data: crops }] = await Promise.all([
    supabase.from("users").select("nickname").eq("id", user.id).maybeSingle(),
    supabase
      .from("farms")
      .select("*")
      .order("created_at", { ascending: true })
      .limit(1)
      .maybeSingle<Farm>(),
    supabase
      .from("crops")
      .select("*, farm:farms!inner(user_id)")
      .eq("farm.user_id", user.id)
      .order("created_at", { ascending: true })
      .returns<Crop[]>(),
  ]);

  const [entries, memory] = await Promise.all([
    fetchRecentEntries(supabase, user.id, 20),
    fetchMemory(supabase, user.id),
  ]);
  const growing = (crops ?? []).filter((c) => c.status === "growing");

  // 작물마다 지금 어느 단계이고 얼마나 목마른지.
  // 홈의 기록만으로는 모자라서 작물별 기록을 따로 센다.
  const { data: tally } = await supabase
    .from("entries")
    .select("crop_id, created_at, work_type, entry_images(id)")
    .eq("user_id", user.id)
    .not("crop_id", "is", null)
    .returns<
      {
        crop_id: string;
        created_at: string;
        work_type: string | null;
        entry_images: { id: string }[];
      }[]
    >();

  const states: CropState = {};
  for (const crop of growing) {
    const mine = (tally ?? [])
      .filter((row) => row.crop_id === crop.id)
      .map((row) => ({
        created_at: row.created_at,
        work_type: row.work_type,
        images: row.entry_images ?? [],
      }));
    const vitality = vitalityFromEntries(mine);
    states[crop.id] = {
      stage: vitality.stage,
      health: vitality.healthInfo.health,
    };
  }
  const nickname = profile?.nickname?.trim();

  return (
    <>
      <main className="page">
        {/* 짜놓은 들판 한 폭. 아침에 밭을 내다보는 자리다. */}
        <header className="woven-field penciled px-5 py-5">
          <div className="selvedge absolute inset-x-0 top-0 h-[5px]" aria-hidden />
          <div className="selvedge absolute inset-x-0 bottom-0 h-[5px]" aria-hidden />

          <Cloud className="absolute top-3 right-6 h-6 w-6 opacity-90" />
          <Bee className="absolute top-10 right-20 h-5 w-5 opacity-90" />
          <Tree className="absolute right-7 bottom-4 h-7 w-7 opacity-90" />

          <h1 className="relative text-lg font-bold text-ink-900">
            안녕하세요{nickname ? `, ${nickname}님` : ""}.
          </h1>
          <p className="relative mt-0.5 text-base text-ink-700">
            {farm ? `${farm.name}${farm.region ? ` · ${farm.region}` : ""}` : ""}
          </p>
          <Link
            href="/my"
            className="relative mt-2 inline-block text-base font-semibold text-moss-700 underline underline-offset-4"
          >
            내 정보
          </Link>
        </header>

        {/* 지난 기록이 돌아오는 자리 */}
        {memory && (
          <section className="mt-5">
            <MemoryCard memory={memory} />
          </section>
        )}

        {/* 내 작물 줄 */}
        <section className="mt-5">
          <CropStrip crops={growing} quickRecord states={states} />
        </section>

        <section className="mt-5 grid gap-3">
          <Link href="/entry/new" className="btn-primary">
            오늘 농사 기록하기
          </Link>
          <Link href="/question/new" className="btn-secondary">
            사진으로 물어보기
          </Link>
        </section>

        {/* 작물일지가 올라오는 자리 */}
        <section className="mt-8">
          <h2 className="handwritten mb-3 text-xl text-ink-900">내 작물일지</h2>

          {entries.length === 0 ? (
            <EmptyState
              title={
                growing.length === 0
                  ? "아직 등록한 작물이 없어요."
                  : "아직 농사 기록이 없어요."
              }
              description={
                growing.length === 0
                  ? "지금 키우고 있는 작물을 하나 등록해보세요."
                  : "오늘 모습을 사진으로 남겨보세요."
              }
              ctaLabel={
                growing.length === 0 ? "+ 작물 등록하기" : "오늘 농사 기록하기"
              }
              ctaHref={growing.length === 0 ? "/crop/new" : "/entry/new"}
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
        </section>
      </main>
      <BottomNav />
    </>
  );
}
