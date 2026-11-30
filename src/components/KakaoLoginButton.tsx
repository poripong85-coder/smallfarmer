"use client";

import { useState } from "react";
import { createClient } from "@/lib/supabase/client";

/** 카카오 로그인. 로그인 상태는 Supabase 가 유지한다 (명세 01). */
export default function KakaoLoginButton() {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function signIn() {
    setBusy(true);
    setError(null);

    const supabase = createClient();
    const { error } = await supabase.auth.signInWithOAuth({
      provider: "kakao",
      options: { redirectTo: `${window.location.origin}/auth/callback` },
    });

    if (error) {
      setError("로그인에 실패했어요. 잠시 후 다시 시도해주세요.");
      setBusy(false);
    }
  }

  return (
    <>
      <button onClick={signIn} disabled={busy} className="btn-kakao">
        <span aria-hidden>💬</span>
        {busy ? "카카오로 이동 중..." : "카카오로 시작하기"}
      </button>
      {error && (
        <p role="alert" className="mt-3 text-center text-base text-red-600">
          {error}
        </p>
      )}
    </>
  );
}
