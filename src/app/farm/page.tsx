import Link from "next/link";
import { redirect } from "next/navigation";
import BottomNav from "@/components/BottomNav";
import CropCard from "@/components/CropCard";
import EmptyState from "@/components/EmptyState";
import { createClient, getSessionUser } from "@/lib/supabase/server";
import type { Crop, Farm } from "@/lib/types";

export const metadata = { title: "내 농장 · 작은 농사" };

/** 05 내 농장 — 작물 목록 (명세 07) */
export default async function FarmPage() {
  const user = await getSessionUser();
  if (!user) redirect("/login");

  const supabase = await createClient();

  const { data: farm } = await supabase
    .from("farms")
    .select("*")
    .order("created_at", { ascending: true })
    .limit(1)
    .maybeSingle<Farm>();

  if (!farm) redirect("/onboarding");

  const { data: crops } = await supabase
    .from("crops")
    .select("*")
    .eq("farm_id", farm.id)
    .order("created_at", { ascending: true })
    .returns<Crop[]>();

  const growing = (crops ?? []).filter((c) => c.status === "growing");
  const finished = (crops ?? []).filter((c) => c.status === "finished");

  return (
    <>
      <main className="page">
        <h1 className="page-title">우리 농장</h1>
        <p className="mt-1 text-lg text-soil-700">
          {farm.name}
          {farm.region ? ` · ${farm.region}` : ""}
        </p>

        <section className="mt-6">
          {(crops ?? []).length === 0 ? (
            <EmptyState
              title="아직 등록한 작물이 없어요."
              description="지금 키우고 있는 작물을 하나 등록해보세요."
              ctaLabel="+ 작물 등록하기"
              ctaHref="/crop/new"
            />
          ) : (
            <>
              <ul className="space-y-3">
                {growing.map((crop) => (
                  <li key={crop.id}>
                    <CropCard crop={crop} />
                  </li>
                ))}
              </ul>

              {finished.length > 0 && (
                <>
                  <h2 className="mt-8 mb-3 text-xl font-bold text-soil-700">
                    농사를 마친 작물
                  </h2>
                  <ul className="space-y-3">
                    {finished.map((crop) => (
                      <li key={crop.id}>
                        <CropCard crop={crop} />
                      </li>
                    ))}
                  </ul>
                </>
              )}

              <Link href="/crop/new" className="btn-secondary mt-6">
                + 작물 등록하기
              </Link>
            </>
          )}
        </section>
      </main>
      <BottomNav />
    </>
  );
}
