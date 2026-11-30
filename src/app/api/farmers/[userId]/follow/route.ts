import { NextResponse } from "next/server";
import { jsonError, requireUser } from "@/lib/api";

type Params = { params: Promise<{ userId: string }> };

/** POST /api/farmers/:id/follow — 그 농장을 팔로우한다 */
export async function POST(_request: Request, { params }: Params) {
  const auth = await requireUser();
  if (!auth.ok) return auth.response;

  const { userId } = await params;
  if (userId === auth.user.id) {
    return jsonError("자기 농장은 팔로우할 수 없어요.", 400);
  }

  const { error } = await auth.supabase
    .from("follows")
    .insert({ follower_id: auth.user.id, following_id: userId });

  // 이미 팔로우 중인 것은 실패가 아니다.
  if (error && error.code !== "23505") return jsonError(error.message, 400);
  return NextResponse.json({ ok: true, following: true });
}

/** DELETE /api/farmers/:id/follow */
export async function DELETE(_request: Request, { params }: Params) {
  const auth = await requireUser();
  if (!auth.ok) return auth.response;

  const { userId } = await params;
  const { error } = await auth.supabase
    .from("follows")
    .delete()
    .eq("follower_id", auth.user.id)
    .eq("following_id", userId);

  if (error) return jsonError(error.message, 400);
  return NextResponse.json({ ok: true, following: false });
}
