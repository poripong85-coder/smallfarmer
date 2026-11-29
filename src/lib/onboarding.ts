import { createClient } from "@/lib/supabase/server";

/**
 * 가입 절차.
 *
 * 카카오로 들어온 다음 세 걸음을 거쳐야 농사를 시작할 수 있다.
 *   1 나를 소개   닉네임과 농사 지역
 *   2 농장 만들기  이름과 형태
 *   3 첫 작물      무엇을 키우는지
 *
 * 명세 21장의 목표 행동(농장 생성 -> 작물 등록 -> 첫 기록)에서
 * 앞의 둘을 가입 절차로 두고, 첫 기록은 홈에서 권한다.
 * 중간에 나갔다 들어와도 하던 걸음으로 돌아오게 한다.
 */
export type OnboardingStep = "profile" | "farm" | "crop" | "done";

/** 화면에 보여줄 걸음 수 */
export const TOTAL_STEPS = 3;

export const STEP_ORDER: Record<Exclude<OnboardingStep, "done">, number> = {
  profile: 1,
  farm: 2,
  crop: 3,
};

export async function getOnboardingStep(): Promise<OnboardingStep> {
  const supabase = await createClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return "profile";

  const { data: profile } = await supabase
    .from("users")
    .select("nickname")
    .eq("id", user.id)
    .maybeSingle();

  if (!profile?.nickname?.trim()) return "profile";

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
  if (step === "profile") return "/onboarding";
  if (step === "farm") return "/onboarding/farm";
  if (step === "crop") return "/onboarding/crop";
  return "/home";
}
