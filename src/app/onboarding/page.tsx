import { redirect } from "next/navigation";
import { createClient, getSessionUser } from "@/lib/supabase/server";
import { getOnboardingStep, onboardingPath } from "@/lib/onboarding";
import FarmForm from "@/components/FarmForm";

export const metadata = { title: "농장 만들기 · 작은 농사" };

/** 02 Onboarding — 농장 만들기 */
export default async function OnboardingFarmPage() {
  const user = await getSessionUser();
  if (!user) redirect("/login");

  const step = await getOnboardingStep();
  if (step !== "farm") redirect(onboardingPath(step));

  const supabase = await createClient();
  const { data: profile } = await supabase
    .from("users")
    .select("nickname")
    .eq("id", user.id)
    .maybeSingle();

  return (
    <main className="page">
      <h1 className="page-title">
        어디에서 작은 농사를
        <br />
        짓고 계세요?
      </h1>
      <p className="mt-3 mb-8 text-lg text-soil-700">
        한 번만 입력하면 돼요.
      </p>

      <FarmForm defaultNickname={profile?.nickname ?? ""} />
    </main>
  );
}
