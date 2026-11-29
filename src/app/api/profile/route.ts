import { NextResponse } from "next/server";
import { jsonError, readJson, requireUser } from "@/lib/api";

interface PatchProfileBody {
  nickname?: string;
  region?: string;
}

/** PATCH /api/profile — 닉네임과 농사 지역 (가입 1걸음) */
export async function PATCH(request: Request) {
  const auth = await requireUser();
  if (!auth.ok) return auth.response;

  const body = await readJson<PatchProfileBody>(request);
  const nickname = body?.nickname?.trim();
  if (!nickname) return jsonError("어떻게 불러드릴지 알려주세요.", 400);

  const { data, error } = await auth.supabase
    .from("users")
    .update({ nickname, region: body?.region?.trim() || null })
    .eq("id", auth.user.id)
    .select()
    .maybeSingle();

  if (error) return jsonError(error.message, 400);
  return NextResponse.json({ profile: data });
}
