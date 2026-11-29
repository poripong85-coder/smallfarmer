import Link from "next/link";
import { redirect } from "next/navigation";
import BottomNav from "@/components/BottomNav";
import CropCard from "@/components/CropCard";
import EmptyState from "@/components/EmptyState";
import { Bee, Cloud, Mushroom, Tree } from "@/components/art";
import { createClient, getSessionUser } from "@/lib/supabase/server";
import { getOnboardingStep, onboardingPath } from "@/lib/onboarding";
import type { Crop, Farm } from "@/lib/types";

export const metadata = { title: "작은 농사" };

/**
 * 홈 — 내 농장.
 * 들어오면 오늘 밭이 어떤지부터 보이고, 바로 기록하거나 물어볼 수 있다.
 * 남긴 기록 전부는 농사일지로, 남의 밭은 친구농장으로 나눠 두었다.
 */
export default async function HomePage() {
  const user = await getSessionUser();
  if (!user) redirect("/login");

  const step = await getOnboardingStep();
  if (step !== "done") redirect(onboardingPath(step));

  const supabase = await createClient();

  const [{ data: profile }, { data: farm }] = await Promise.all([
    supabase.from("users").select("nickname").eq("id", user.id).maybeSingle(),
    supabase
      .from("farms")
      .select("*")
      .order("created_at", { ascending: true })
      .limit(1)
      .maybeSingle<Farm>(),
  ]);

  const { data: crops } = await supabase
    .from("crops")
    .select("*, farm:farms!inner(user_id)")
    .eq("farm.user_id", user.id)
    .order("created_at", { ascending: true })
    .returns<Crop[]>();

  const all = crops ?? [];
  const growing = all.filter((c) => c.status === "growing");
  const finished = all.filter((c) => c.status === "finished");
  const nickname = profile?.nickname?.trim();

  return (
    <>
      <main className="page">
        {/* 짜놓은 들판 한 폭. 아침에 밭을 내다보는 자리다. */}
        <header className="woven-field penciled px-5 py-6">
          <div className="selvedge absolute inset-x-0 top-0 h-[5px]" aria-hidden />
          <div className="selvedge absolute inset-x-0 bottom-0 h-[5px]" aria-hidden />

          <Cloud className="absolute top-3 right-6 h-6 w-6 opacity-90" />
          <Bee className="absolute top-10 right-20 h-5 w-5 opacity-90" />
          <Tree className="absolute right-7 bottom-5 h-7 w-7 opacity-90" />
          <Mushroom className="absolute bottom-3 right-20 h-5 w-5 opacity-90" />

          <p className="relative text-base font-bold text-moss-700">작은 농사</p>
          <h1 className="relative mt-1 text-2xl font-bold text-ink-900">
            안녕하세요{nickname ? `, ${nickname}님` : ""}.
          </h1>
          <p className="relative mt-1 text-base text-ink-700">
            {farm ? `${farm.name}${farm.region ? ` · ${farm.region}` : ""}` : "오늘도 들러주셨네요."}
          </p>

          <Link
            href="/my"
            className="relative mt-3 inline-block text-base font-semibold text-moss-700 underline underline-offset-4"
          >
            내 정보
          </Link>
        </header>

        <section className="mt-7">
          <h2 className="mb-3 text-xl font-bold text-ink-900">오늘 우리 농장</h2>

          {all.length === 0 ? (
            <EmptyState
              title="아직 등록한 작물이 없어요."
              description="지금 키우고 있는 작물을 하나 등록해보세요."
              ctaLabel="+ 작물 등록하기"
              ctaHref="/crop/new"
            />
          ) : (
            <ul className="space-y-4">
              {growing.map((crop) => (
                <li key={crop.id}>
                  <CropCard crop={crop} />
                </li>
              ))}
            </ul>
          )}
        </section>

        {/* 큰 CTA 두 개 — 사진 질문은 별도 탭이 아니라 여기에 둔다 */}
        <section className="mt-7 grid gap-3">
          <Link href="/question/new" className="btn-primary">
            사진으로 물어보기
          </Link>
          <Link href="/entry/new" className="btn-secondary">
            오늘 농사 기록하기
          </Link>
        </section>

        {all.length > 0 && (
          <Link href="/crop/new" className="btn-secondary mt-3">
            + 작물 등록하기
          </Link>
        )}

        {finished.length > 0 && (
          <section className="mt-9">
            <h2 className="mb-3 text-xl font-bold text-ink-700">
              농사를 마친 작물
            </h2>
            <ul className="space-y-4">
              {finished.map((crop) => (
                <li key={crop.id}>
                  <CropCard crop={crop} />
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
