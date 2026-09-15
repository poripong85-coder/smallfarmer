import { createClient } from "@/lib/supabase/server";

/**
 * 명세 21장 — 가입 첫날 목표 행동.
 * 농장 생성 -> 작물 1개 등록 -> 첫 사진 기록.
 * 아직 안 끝난 단계로 보내기 위해 어디까지 왔는지 본다.
 */
export type OnboardingStep = "farm" | "crop" | "done";

export async function getOnboardingStep(): Promise<OnboardingStep> {
  const supabase = await createClient();

  const { count: farmCount } = await supabase
    .from("farms")
    .select("id", { count: "exact", head: true });

  if (!farmCount) return "farm";

  const { count: cropCount } = await supabase
    .from("crops")
    .select("id", { count: "exact", head: true });

  if (!cropCount) return "crop";
  return "done";
}

export function onboardingPath(step: OnboardingStep): string {
  if (step === "farm") return "/onboarding";
  if (step === "crop") return "/onboarding/crop";
  return "/home";
}
