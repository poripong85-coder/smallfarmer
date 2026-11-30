import { redirect } from "next/navigation";
import { getSessionUser } from "@/lib/supabase/server";
import { getOnboardingStep, onboardingPath } from "@/lib/onboarding";
import OnboardingSteps from "@/components/OnboardingSteps";
import FarmForm from "@/components/FarmForm";

export const metadata = { title: "농장 만들기 · 작은 농사" };

/** 가입 2걸음 — 농장 만들기 (명세 02) */
export default async function OnboardingFarmPage() {
  const user = await getSessionUser();
  if (!user) redirect("/login");

  const step = await getOnboardingStep();
  if (step !== "farm") redirect(onboardingPath(step));

  return (
    <main className="page">
      <OnboardingSteps current={2} />

      <h1 className="page-title">
        어디에서 작은 농사를
        <br />
        짓고 계세요?
      </h1>
      <p className="mt-3 mb-8 text-lg text-ink-700">
        밭에 이름을 붙여두면 찾기 쉬워요.
      </p>

      <FarmForm />
    </main>
  );
}
