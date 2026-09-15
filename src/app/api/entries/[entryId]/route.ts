import { NextResponse } from "next/server";
import { jsonError, requireUser } from "@/lib/api";

type Params = { params: Promise<{ entryId: string }> };

/** DELETE /api/entries/:id */
export async function DELETE(_request: Request, { params }: Params) {
  const auth = await requireUser();
  if (!auth.ok) return auth.response;

  const { entryId } = await params;
  const { error } = await auth.supabase
    .from("entries")
    .delete()
    .eq("id", entryId);

  if (error) return jsonError(error.message, 400);
  return NextResponse.json({ ok: true });
}
