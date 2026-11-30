import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import BottomNav from "@/components/BottomNav";
import EmptyState from "@/components/EmptyState";
import EntryCard from "@/components/EntryCard";
import { createClient, getSessionUser } from "@/lib/supabase/server";
import { fetchCropEntries } from "@/lib/entries";
import { cropTint } from "@/lib/crops";
import { vitalityFromEntries } from "@/lib/growth";
import { CropArt } from "@/components/art";
import PlantPanel from "@/components/PlantPanel";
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
  const tint = cropTint(crop.crop_name);

  // 남의 작물이면 공개된 일지만 보이고 쓰기 버튼은 두지 않는다.
  const { data: mine } = await supabase.rpc("is_my_crop", {
    target_crop_id: crop.id,
  });
  const isMine = mine === true;

  // 같이 자라고 같이 시드는 친구의 상태
  const vitality = vitalityFromEntries(
    entries.map((e) => ({
      created_at: e.created_at,
      work_type: e.work_type,
      images: e.images,
    })),
  );

  return (
    <>
      <main className="page">
        <Link
          href={isMine ? "/journal" : "/feed"}
          className="text-base text-ink-700"
        >
          ← {isMine ? "작물일지" : "친구농장"}
        </Link>

        {/*
          * 작물 한 포기의 프로필.
          * 작물이 계정이고 일지가 그 계정의 게시글이라, 머리에 작물을 세우고
          * 심은 날 · 키운 지 · 남긴 기록 수를 나란히 둔다.
          */}
        <header className={`patch stitched mt-3 p-5 ${tint.line}`}>
          <div className="flex items-center gap-4">
            <span
              className={`gingham sticker tilt-a flex h-[72px] w-[72px] shrink-0 items-center justify-center ${tint.tile}`}
            >
              <CropArt name={crop.crop_name} className="h-12 w-12" />
            </span>

            <div className="min-w-0 flex-1">
              <h1 className="truncate text-2xl font-bold text-ink-900">
                {crop.crop_name}
              </h1>
              <p className="handwritten mt-0.5 text-lg text-clay-600">
                {crop.status === "finished"
                  ? "농사 마침"
                  : growingLabel(crop.planted_at)}
              </p>
            </div>
          </div>

          <dl className="mt-5 flex gap-2 text-center">
            <div
              className="flex-1 bg-paper-200 px-2 py-2.5"
              style={{ borderRadius: "var(--radius-patch-sm)" }}
            >
              <dt className="text-xs text-ink-700">심은 날</dt>
              <dd className="handwritten text-lg text-ink-900">
                {crop.planted_at ? formatDate(crop.planted_at) : "—"}
              </dd>
            </div>
            <div
              className="flex-1 bg-paper-200 px-2 py-2.5"
              style={{ borderRadius: "var(--radius-patch-sm)" }}
            >
              <dt className="text-xs text-ink-700">키운 지</dt>
              <dd className="handwritten text-lg text-ink-900">
                {crop.status === "finished"
                  ? "마침"
                  : growingLabel(crop.planted_at).replace("심은 지 ", "")}
              </dd>
            </div>
            <div
              className="flex-1 bg-paper-200 px-2 py-2.5"
              style={{ borderRadius: "var(--radius-patch-sm)" }}
            >
              <dt className="text-xs text-ink-700">남긴 기록</dt>
              <dd className="handwritten text-lg text-ink-900">
                {entries.length}개
              </dd>
            </div>
          </dl>

          {crop.memo && (
            <p
              className="mt-4 bg-paper-200 p-4 text-base text-ink-700"
              style={{ borderRadius: "var(--radius-patch-sm)" }}
            >
              {crop.memo}
            </p>
          )}
        </header>

        <PlantPanel cropName={crop.crop_name} vitality={vitality} className="mt-4" />

        {isMine && (
          <div className="mt-6 grid gap-3">
            <Link href={`/entry/new?cropId=${crop.id}`} className="btn-primary">
              기록하기
            </Link>
            <Link
              href={`/question/new?cropId=${crop.id}`}
              className="btn-secondary"
            >
              사진으로 물어보기
            </Link>
          </div>
        )}

        <Link
          href={`/crop/${crop.id}/photos`}
          className="btn-secondary mt-3"
        >
          자란 모습 사진으로 보기
        </Link>

        <section className="mt-8">
          <h2 className="handwritten mb-4 text-xl text-ink-900">
            {crop.crop_name} 일지
          </h2>

          {entries.length === 0 ? (
            isMine ? (
              <EmptyState
                title="아직 농사 기록이 없어요."
                description="오늘 모습을 사진으로 남겨보세요."
                ctaLabel="오늘 농사 기록하기"
                ctaHref={`/entry/new?cropId=${crop.id}`}
              />
            ) : (
              <div className="card text-center">
                <p className="text-lg font-bold text-ink-900">
                  아직 공개된 일지가 없어요.
                </p>
              </div>
            )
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
