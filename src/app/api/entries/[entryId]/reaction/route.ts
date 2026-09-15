import { NextResponse } from "next/server";
import { jsonError, requireUser } from "@/lib/api";

type Params = { params: Promise<{ entryId: string }> };

/** POST /api/entries/:id/reaction — '잘 키우셨어요' (명세 10) */
export async function POST(_request: Request, { params }: Params) {
  const auth = await requireUser();
  if (!auth.ok) return auth.response;

  const { entryId } = await params;
  const { error } = await auth.supabase.from("reactions").insert({
    entry_id: entryId,
    user_id: auth.user.id,
    reaction_type: "good_job",
  });

  // 이미 누른 경우는 실패가 아니다.
  if (error && error.code !== "23505") return jsonError(error.message, 400);
  return NextResponse.json({ ok: true });
}

/** DELETE /api/entries/:id/reaction */
export async function DELETE(_request: Request, { params }: Params) {
  const auth = await requireUser();
  if (!auth.ok) return auth.response;

  const { entryId } = await params;
  const { error } = await auth.supabase
    .from("reactions")
    .delete()
    .eq("entry_id", entryId)
    .eq("user_id", auth.user.id);

  if (error) return jsonError(error.message, 400);
  return NextResponse.json({ ok: true });
}
