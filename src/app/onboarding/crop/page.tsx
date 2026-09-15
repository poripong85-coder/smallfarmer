import { redirect } from "next/navigation";
import { getSessionUser } from "@/lib/supabase/server";
import { getOnboardingStep, onboardingPath } from "@/lib/onboarding";
import CropForm from "@/components/CropForm";

export const metadata = { title: "작물 등록 · 작은 농사" };

/** 03 Onboarding — 첫 작물 등록 */
export default async function OnboardingCropPage() {
  const user = await getSessionUser();
  if (!user) redirect("/login");

  const step = await getOnboardingStep();
  if (step !== "crop") redirect(onboardingPath(step));

  return (
    <main className="page">
      <h1 className="page-title">
        지금 키우고 있는 작물을
        <br />
        하나 등록해보세요.
      </h1>
      <p className="mt-3 mb-8 text-lg text-soil-700">
        나중에 얼마든지 더 추가할 수 있어요.
      </p>

      {/* 등록하자마자 첫 기록을 남길 수 있도록 작물 화면으로 보낸다 */}
      <CropForm userId={user.id} nextHref="crop" />
    </main>
  );
}
