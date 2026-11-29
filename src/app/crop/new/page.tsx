import Link from "next/link";
import { redirect } from "next/navigation";
import { getSessionUser } from "@/lib/supabase/server";
import BottomNav from "@/components/BottomNav";
import CropForm from "@/components/CropForm";

export const metadata = { title: "작물 등록 · 작은 농사" };

export default async function NewCropPage() {
  const user = await getSessionUser();
  if (!user) redirect("/login");

  return (
    <>
      <main className="page">
        <Link href="/home" className="text-lg text-ink-700">
          ← 우리 농장
        </Link>
        <h1 className="page-title mt-3 mb-8">작물 등록하기</h1>
        <CropForm userId={user.id} nextHref="crop" />
      </main>
      <BottomNav />
    </>
  );
}
