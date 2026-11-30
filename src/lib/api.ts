import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import type { SupabaseClient, User } from "@supabase/supabase-js";

export function jsonError(message: string, status: number) {
  return NextResponse.json({ error: message }, { status });
}

/**
 * 로그인한 사용자와 Supabase 클라이언트를 함께 돌려준다.
 * 로그인하지 않았으면 그대로 401 응답을 돌려준다.
 */
export async function requireUser(): Promise<
  | { ok: true; user: User; supabase: SupabaseClient }
  | { ok: false; response: NextResponse }
> {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return { ok: false, response: jsonError("로그인이 필요해요.", 401) };
  }
  return { ok: true, user, supabase };
}

/** 요청 본문을 JSON 으로 읽는다. 비어 있거나 깨져 있으면 null. */
export async function readJson<T>(request: Request): Promise<T | null> {
  try {
    return (await request.json()) as T;
  } catch {
    return null;
  }
}
