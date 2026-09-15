import Link from "next/link";
import { redirect } from "next/navigation";
import BottomNav from "@/components/BottomNav";
import EmptyState from "@/components/EmptyState";
import QuestionForm from "@/components/QuestionForm";
import { createClient, getSessionUser } from "@/lib/supabase/server";
import type { Crop } from "@/lib/types";

export const metadata = { title: "사진으로 물어보기 · 작은 농사" };

type Props = { searchParams: Promise<{ cropId?: string }> };

/** 08 사진 질문 작성 */
export default async function NewQuestionPage({ searchParams }: Props) {
  const user = await getSessionUser();
  if (!user) redirect("/login");

  const { cropId } = await searchParams;
  const supabase = await createClient();

  const { data: crops } = await supabase
    .from("crops")
    .select("id, crop_name, farm:farms!inner(user_id)")
    .eq("farm.user_id", user.id)
    .order("created_at", { ascending: true })
    .returns<Pick<Crop, "id" | "crop_name">[]>();

  const backHref = cropId ? `/crop/${cropId}` : "/home";

  return (
    <>
      <main className="page">
        <Link href={backHref} className="text-lg text-soil-700">
          ← 돌아가기
        </Link>
        <h1 className="page-title mt-3">사진으로 물어보기</h1>
        <p className="mt-2 mb-8 text-lg text-soil-700">
          잎이나 열매가 잘 보이게 찍으면 더 정확해요.
        </p>

        {(crops ?? []).length === 0 ? (
          <EmptyState
            title="아직 등록한 작물이 없어요."
            description="먼저 작물을 등록하면 사진으로 물어볼 수 있어요."
            ctaLabel="+ 작물 등록하기"
            ctaHref="/crop/new"
          />
        ) : (
          <QuestionForm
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
