import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";

/** 카카오 로그인 후 돌아오는 자리. 코드를 세션으로 바꾼다. */
export async function GET(request: Request) {
  const { searchParams, origin } = new URL(request.url);
  const code = searchParams.get("code");

  if (!code) {
    return NextResponse.redirect(`${origin}/login?error=missing_code`);
  }

  const supabase = await createClient();
  const { error } = await supabase.auth.exchangeCodeForSession(code);

  if (error) {
    return NextResponse.redirect(`${origin}/login?error=auth_failed`);
  }

  // 어디로 갈지는 루트 페이지가 정한다 (온보딩 진행 상황에 따라).
  return NextResponse.redirect(`${origin}/`);
}
