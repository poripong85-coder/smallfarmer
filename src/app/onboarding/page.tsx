import { redirect } from "next/navigation";
import { createClient, getSessionUser } from "@/lib/supabase/server";
import { getOnboardingStep, onboardingPath } from "@/lib/onboarding";
import OnboardingSteps from "@/components/OnboardingSteps";
import ProfileForm from "@/components/ProfileForm";
import type { User } from "@/lib/types";

export const metadata = { title: "가입 · 작은 농사" };

/** 가입 1걸음 — 나를 소개 */
export default async function OnboardingProfilePage() {
  const user = await getSessionUser();
  if (!user) redirect("/login");

  const step = await getOnboardingStep();
  if (step !== "profile") redirect(onboardingPath(step));

  const supabase = await createClient();
  const { data: profile } = await supabase
    .from("users")
    .select("nickname, region")
    .eq("id", user.id)
    .maybeSingle<Pick<User, "nickname" | "region">>();

  return (
    <main className="page">
      <OnboardingSteps current={1} />

      <h1 className="page-title">
        반갑습니다.
        <br />
        먼저 인사부터 나눌까요?
      </h1>
      <p className="mt-3 mb-8 text-lg text-ink-700">
        한 번만 입력하면 돼요.
      </p>

      <ProfileForm
        defaultNickname={profile?.nickname ?? ""}
        defaultRegion={profile?.region ?? ""}
      />
    </main>
  );
}
