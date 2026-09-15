import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import BottomNav from "@/components/BottomNav";
import EmptyState from "@/components/EmptyState";
import EntryCard from "@/components/EntryCard";
import { createClient, getSessionUser } from "@/lib/supabase/server";
import { fetchCropEntries } from "@/lib/entries";
import { cropEmoji } from "@/lib/crops";
import { formatDate, growingLabel } from "@/lib/dates";
import type { Crop } from "@/lib/types";

type Props = { params: Promise<{ cropId: string }> };

export async function generateMetadata({ params }: Props) {
  const { cropId } = await params;
  const supabase = await createClient();
  const { data } = await supabase
    .from("crops")
    .select("crop_name")
    .eq("id", cropId)
    .maybeSingle();

  return { title: data ? `${data.crop_name} · 작은 농사` : "작은 농사" };
}

/**
 * 06 작물 상세 — 이 서비스의 핵심 자산 (명세 08, 27).
 * 성장 기록 + 사진 + 질문 + AI 답변 + 수확 기록이 한 자리에 쌓인다.
 */
export default async function CropDetailPage({ params }: Props) {
  const user = await getSessionUser();
  if (!user) redirect("/login");

  const { cropId } = await params;
  const supabase = await createClient();

  const { data: crop } = await supabase
    .from("crops")
    .select("*")
    .eq("id", cropId)
    .maybeSingle<Crop>();

  if (!crop) notFound();

  const entries = await fetchCropEntries(supabase, crop.id, user.id);

  return (
    <>
      <main className="page">
        <Link href="/farm" className="text-lg text-soil-700">
          ← 내 농장
        </Link>

        <header className="mt-3">
          <h1 className="text-3xl font-bold text-soil-900">
            <span aria-hidden>{cropEmoji(crop.crop_name)}</span>{" "}
            {crop.crop_name}
          </h1>

          <dl className="mt-4 flex gap-8">
            {crop.planted_at && (
              <div>
                <dt className="text-base text-soil-700">심은 날</dt>
                <dd className="text-xl font-semibold">
                  {formatDate(crop.planted_at)}
                </dd>
              </div>
            )}
            <div>
              <dt className="text-base text-soil-700">키운 지</dt>
              <dd className="text-xl font-semibold">
                {crop.status === "finished"
                  ? "농사 마침"
                  : growingLabel(crop.planted_at).replace("심은 지 ", "")}
              </dd>
            </div>
          </dl>

          {crop.memo && (
            <p className="mt-4 rounded-2xl bg-soil-100 p-4 text-lg text-soil-700">
              {crop.memo}
            </p>
          )}
        </header>

        <div className="mt-6 grid gap-3">
          <Link href={`/entry/new?cropId=${crop.id}`} className="btn-primary">
            ✏️ 기록하기
          </Link>
          <Link href={`/question/new?cropId=${crop.id}`} className="btn-secondary">
            📷 사진으로 물어보기
          </Link>
        </div>

        <section className="mt-8">
          <h2 className="mb-4 text-xl font-bold text-soil-900">농사 기록</h2>

          {entries.length === 0 ? (
            <EmptyState
              title="아직 농사 기록이 없어요."
              description="오늘 모습을 사진으로 남겨보세요."
              ctaLabel="오늘 농사 기록하기"
              ctaHref={`/entry/new?cropId=${crop.id}`}
            />
          ) : (
            <ul className="space-y-4">
              {entries.map((entry) => (
                <li key={entry.id}>
                  <EntryCard entry={entry} />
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
