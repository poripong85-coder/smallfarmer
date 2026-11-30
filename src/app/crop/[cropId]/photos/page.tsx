import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import BottomNav from "@/components/BottomNav";
import { CropArt } from "@/components/art";
import { createClient, getSessionUser } from "@/lib/supabase/server";
import { cropTint } from "@/lib/crops";
import { daysSincePlanted, formatDate } from "@/lib/dates";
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

  return { title: data ? `${data.crop_name} 자란 모습 · 작은 농사` : "작은 농사" };
}

interface PhotoRow {
  id: string;
  image_url: string;
  entries: { created_at: string } | null;
}

/**
 * 자란 모습 — 한 작물의 사진만 심은 순서대로 늘어놓는다.
 *
 * 글은 읽어야 알지만 사진은 보면 바로 안다.
 * 모종에서 지금까지가 한 화면에 깔리면, 그동안 들인 품이 눈에 보인다.
 * 일지를 이어갈 가장 큰 힘이 여기서 나온다.
 */
export default async function CropPhotosPage({ params }: Props) {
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

  // 사진은 기록에 매달려 있으므로 기록의 날짜로 줄을 세운다.
  const { data: photos } = await supabase
    .from("entry_images")
    .select("id, image_url, entries!inner(created_at, crop_id)")
    .eq("entries.crop_id", cropId)
    .order("created_at", { referencedTable: "entries", ascending: true })
    .returns<PhotoRow[]>();

  const rows = (photos ?? [])
    .map((row) => ({
      id: row.id,
      url: row.image_url,
      at: row.entries?.created_at ?? null,
    }))
    .filter((row) => row.at)
    .sort((a, b) => (a.at! < b.at! ? -1 : 1));

  const tint = cropTint(crop.crop_name);

  return (
    <>
      <main className="page">
        <Link href={`/crop/${crop.id}`} className="text-base text-ink-700">
          ← {crop.crop_name} 일지
        </Link>

        <header className="mt-3 flex items-center gap-3">
          <span
            className={`gingham sticker tilt-a flex h-12 w-12 shrink-0 items-center justify-center ${tint.tile}`}
          >
            <CropArt name={crop.crop_name} className="h-8 w-8" />
          </span>
          <div>
            <h1 className="text-xl font-bold text-ink-900">
              {crop.crop_name} 자란 모습
            </h1>
            <p className="handwritten text-base text-clay-600">
              사진 {rows.length}장
            </p>
          </div>
        </header>

        {rows.length === 0 ? (
          <div className="card mt-6 text-center">
            <CropArt name={crop.crop_name} className="mx-auto h-10 w-10" />
            <p className="mt-2 text-lg font-bold text-ink-900">
              아직 사진이 없어요.
            </p>
            <p className="mt-1.5 text-base text-ink-700">
              오늘 모습을 한 장 남겨두면 자라는 게 눈에 보여요.
            </p>
            <Link
              href={`/entry/new?cropId=${crop.id}`}
              className="btn-primary mt-5"
            >
              사진 남기기
            </Link>
          </div>
        ) : (
          <ol className="mt-6 grid grid-cols-2 gap-3">
            {rows.map((row, i) => {
              const days = daysSincePlanted(crop.planted_at);
              const at = new Date(row.at!);
              const since =
                crop.planted_at && days !== null
                  ? Math.max(
                      0,
                      Math.round(
                        (at.getTime() -
                          new Date(`${crop.planted_at}T00:00:00`).getTime()) /
                          86_400_000,
                      ),
                    )
                  : null;

              return (
                <li key={row.id} className={i % 2 ? "tilt-b" : "tilt-a"}>
                  <figure className="tape">
                    {/* Supabase Storage 공개 URL */}
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={row.url}
                      alt={`${crop.crop_name} ${formatDate(row.at)}`}
                      loading="lazy"
                      className="aspect-square w-full rounded-[0.5rem] border-4 border-paper-50 object-cover shadow-sm"
                    />
                    <figcaption className="mt-1.5 text-center">
                      <span className="handwritten block text-base text-clay-600">
                        {formatDate(row.at)}
                      </span>
                      {since !== null && (
                        <span className="block text-xs text-ink-500">
                          심은 지 {since}일
                        </span>
                      )}
                    </figcaption>
                  </figure>
                </li>
              );
            })}
          </ol>
        )}
      </main>
      <BottomNav />
    </>
  );
}
