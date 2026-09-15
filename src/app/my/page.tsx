import { redirect } from "next/navigation";
import BottomNav from "@/components/BottomNav";
import SignOutButton from "@/components/SignOutButton";
import { createClient, getSessionUser } from "@/lib/supabase/server";
import { formatDate } from "@/lib/dates";
import type { Farm, User } from "@/lib/types";

export const metadata = { title: "MY · 작은 농사" };

/** MY — 내 정보 / 설정 (명세 11) */
export default async function MyPage() {
  const user = await getSessionUser();
  if (!user) redirect("/login");

  const supabase = await createClient();

  const [{ data: profile }, { data: farm }, { count: entryCount }] =
    await Promise.all([
      supabase.from("users").select("*").eq("id", user.id).maybeSingle<User>(),
      supabase
        .from("farms")
        .select("*")
        .order("created_at", { ascending: true })
        .limit(1)
        .maybeSingle<Farm>(),
      supabase
        .from("entries")
        .select("id", { count: "exact", head: true })
        .eq("user_id", user.id),
    ]);

  return (
    <>
      <main className="page">
        <h1 className="page-title">MY</h1>

        <section className="card mt-6">
          <p className="text-2xl font-bold text-soil-900">
            {profile?.nickname?.trim() || "농부"}님
          </p>
          {profile?.region && (
            <p className="mt-1 text-lg text-soil-700">{profile.region}</p>
          )}
          {profile?.created_at && (
            <p className="mt-3 text-base text-soil-700">
              {formatDate(profile.created_at)}부터 함께하고 있어요.
            </p>
          )}
        </section>

        {farm && (
          <section className="card mt-4">
            <h2 className="text-lg font-bold text-soil-700">내 농장</h2>
            <p className="mt-1 text-xl font-semibold">{farm.name}</p>
            <p className="text-lg text-soil-700">
              {farm.farm_type}
              {farm.region ? ` · ${farm.region}` : ""}
            </p>
          </section>
        )}

        <section className="card mt-4">
          <h2 className="text-lg font-bold text-soil-700">남긴 농사 기록</h2>
          <p className="mt-1 text-2xl font-bold text-leaf-700">
            {entryCount ?? 0}개
          </p>
        </section>

        <div className="mt-8">
          <SignOutButton />
        </div>
      </main>
      <BottomNav />
    </>
  );
}
