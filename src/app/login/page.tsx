import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { getSessionUser } from "@/lib/supabase/server";
import KakaoLoginButton from "@/components/KakaoLoginButton";

export const metadata: Metadata = { title: "작은 농사" };

/** 01 Splash / Login — 회원가입 폼은 따로 만들지 않는다 (명세 01). */
export default async function LoginPage() {
  if (await getSessionUser()) redirect("/");

  return (
    <main className="flex min-h-dvh flex-col justify-between px-6 py-12">
      <div className="mx-auto w-full max-w-lg pt-16 text-center">
        <p aria-hidden className="text-6xl">
          🌱
        </p>
        <h1 className="mt-6 text-3xl font-bold text-soil-900">작은 농사</h1>
        <p className="mt-3 text-xl leading-relaxed text-soil-700">
          작은 농사를 짓는 사람들의
          <br />
          조언, 기록, 자랑이 모이는 곳
        </p>
      </div>

      <div className="mx-auto w-full max-w-lg">
        <KakaoLoginButton />
        <p className="mt-4 text-center text-base text-soil-700">
          카카오로 간편하게 시작할 수 있어요.
        </p>
      </div>
    </main>
  );
}
