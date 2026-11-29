import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { getSessionUser } from "@/lib/supabase/server";
import KakaoLoginButton from "@/components/KakaoLoginButton";
import { CropArt } from "@/components/art";

export const metadata: Metadata = { title: "작은 농사" };

/** 01 Splash / Login — 회원가입 폼은 따로 만들지 않는다 (명세 01). */
export default async function LoginPage() {
  if (await getSessionUser()) redirect("/");

  return (
    <main className="flex min-h-dvh flex-col justify-center gap-9 px-6 py-10">
      {/* 기록장 표지처럼 — 작은 스티커 한 장과 새겨둔 글귀 */}
      <div className="mx-auto w-full max-w-sm">
        <div className="patch stitched px-7 py-12 text-center text-moss-700">
          <span
            className="gingham inline-flex h-16 w-16 items-center justify-center bg-moss-100 text-moss-600"
            style={{ borderRadius: "var(--radius-patch-sm)" }}
          >
            <CropArt name="새싹" className="h-10 w-10" />
          </span>

          <h1 className="handwritten mt-5 text-3xl text-ink-900">작은 농사</h1>

          <p className="mt-3 text-xl leading-relaxed text-ink-700">
            작은 농사를 짓는 사람들의
            <br />
            조언, 기록, 자랑이 모이는 곳
          </p>

          <p className="mt-8 text-base leading-relaxed text-ink-500">
            오래 곁에 두고 싶은 기록장.
            <br />
            심은 날과 물 준 날을 적어두면
            <br />
            한 해가 한 권이 됩니다.
          </p>
        </div>
      </div>

      <div className="mx-auto w-full max-w-sm">
        <KakaoLoginButton />
        <p className="mt-4 text-center text-base text-ink-700">
          카카오로 간편하게 시작할 수 있어요.
        </p>
      </div>
    </main>
  );
}
