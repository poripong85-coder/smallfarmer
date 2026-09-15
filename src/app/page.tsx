import { redirect } from "next/navigation";
import { getSessionUser } from "@/lib/supabase/server";
import { getOnboardingStep, onboardingPath } from "@/lib/onboarding";

/** 서비스 진입 — 어디까지 왔는지 보고 알맞은 화면으로 보낸다 (명세 12장). */
export default async function RootPage() {
  const user = await getSessionUser();
  if (!user) redirect("/login");

  redirect(onboardingPath(await getOnboardingStep()));
}
