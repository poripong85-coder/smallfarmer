import Link from "next/link";
import { redirect } from "next/navigation";
import BottomNav from "@/components/BottomNav";
import CropCard from "@/components/CropCard";
import EmptyState from "@/components/EmptyState";
import { createClient, getSessionUser } from "@/lib/supabase/server";
import type { Crop } from "@/lib/types";

export const metadata = { title: "작물일지 · 작은 농사" };

/**
 * 작물일지 — 일지는 작물마다 따로 쌓인다.
 * 여기서 작물을 고르면 그 작물의 연대기로 들어간다.
 * 홈이 전부 섞어 흘려보내는 피드라면, 여기는 작물별로 갈라 둔 서가다.
 */
export default async function JournalPage() {
  const user = await getSessionUser();
  if (!user) redirect("/login");

  const supabase = await createClient();
  const { data: crops } = await supabase
    .from("crops")
    .select("*, farm:farms!inner(user_id)")
    .eq("farm.user_id", user.id)
    .order("created_at", { ascending: true })
    .returns<Crop[]>();

  const all = crops ?? [];
  const growing = all.filter((c) => c.status === "growing");
  const finished = all.filter((c) => c.status === "finished");

  return (
    <>
      <main className="page">
        <h1 className="page-title">작물일지</h1>
        <p className="mt-1 mb-6 text-lg text-ink-700">
          작물을 고르면 그 작물의 기록만 모아서 볼 수 있어요.
        </p>

        {all.length === 0 ? (
          <EmptyState
            title="아직 등록한 작물이 없어요."
            description="지금 키우고 있는 작물을 하나 등록해보세요."
            ctaLabel="+ 작물 등록하기"
            ctaHref="/crop/new"
          />
        ) : (
          <>
            <ul className="space-y-4">
              {growing.map((crop) => (
                <li key={crop.id}>
                  <CropCard crop={crop} />
                </li>
              ))}
            </ul>

            {finished.length > 0 && (
              <>
                <h2 className="mt-9 mb-3 text-xl font-bold text-ink-700">
                  농사를 마친 작물
                </h2>
                <ul className="space-y-4">
                  {finished.map((crop) => (
                    <li key={crop.id}>
                      <CropCard crop={crop} />
                    </li>
                  ))}
                </ul>
              </>
            )}

            <Link href="/crop/new" className="btn-secondary mt-7">
              + 작물 등록하기
            </Link>
          </>
        )}
      </main>
      <BottomNav />
    </>
  );
}
