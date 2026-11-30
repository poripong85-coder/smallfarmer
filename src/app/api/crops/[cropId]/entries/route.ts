import { NextResponse } from "next/server";
import { jsonError, requireUser } from "@/lib/api";
import { fetchCropEntries } from "@/lib/entries";

type Params = { params: Promise<{ cropId: string }> };

/** GET /api/crops/:id/entries — 작물 타임라인 */
export async function GET(_request: Request, { params }: Params) {
  const auth = await requireUser();
  if (!auth.ok) return auth.response;

  const { cropId } = await params;
  try {
    const entries = await fetchCropEntries(auth.supabase, cropId, auth.user.id);
    return NextResponse.json({ entries });
  } catch (error) {
    return jsonError((error as Error).message, 500);
  }
}
