import { NextResponse } from "next/server";
import { jsonError, requireUser } from "@/lib/api";
import { fetchFeed } from "@/lib/entries";

/** GET /api/feed — 농사 이야기 (공개 기록) */
export async function GET(request: Request) {
  const auth = await requireUser();
  if (!auth.ok) return auth.response;

  const limitParam = new URL(request.url).searchParams.get("limit");
  const limit = Math.min(Math.max(Number(limitParam) || 30, 1), 50);

  try {
    const entries = await fetchFeed(auth.supabase, auth.user.id, limit);
    return NextResponse.json({ entries });
  } catch (error) {
    return jsonError((error as Error).message, 500);
  }
}
