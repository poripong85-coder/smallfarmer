import Link from "next/link";
import { redirect } from "next/navigation";
import BottomNav from "@/components/BottomNav";
import EmptyState from "@/components/EmptyState";
import EntryForm from "@/components/EntryForm";
import { createClient, getSessionUser } from "@/lib/supabase/server";
import type { Crop } from "@/lib/types";

export const metadata = { title: "농사 기록 · 작은 농사" };

type Props = { searchParams: Promise<{ cropId?: string }> };

/** 07 농사 기록 작성 */
export default async function NewEntryPage({ searchParams }: Props) {
  const user = await getSessionUser();
  if (!user) redirect("/login");

  const { cropId } = await searchParams;
  const supabase = await createClient();

  const { data: crops } = await supabase
    .from("crops")
    .select("id, crop_name, farm:farms!inner(user_id)")
    .eq("farm.user_id", user.id)
    .eq("status", "growing")
    .order("created_at", { ascending: true })
    .returns<Pick<Crop, "id" | "crop_name">[]>();

  const backHref = cropId ? `/crop/${cropId}` : "/home";

  return (
    <>
      <main className="page">
        <Link href={backHref} className="text-lg text-soil-700">
          ← 돌아가기
        </Link>
        <h1 className="page-title mt-3 mb-8">오늘 농사 기록하기</h1>

        {(crops ?? []).length === 0 ? (
          <EmptyState
            title="아직 등록한 작물이 없어요."
            description="지금 키우고 있는 작물을 하나 등록해보세요."
            ctaLabel="+ 작물 등록하기"
            ctaHref="/crop/new"
          />
        ) : (
          <EntryForm
            userId={user.id}
            crops={crops ?? []}
            defaultCropId={cropId ?? null}
          />
        )}
      </main>
      <BottomNav />
    </>
  );
}
