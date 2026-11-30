import { NextResponse } from "next/server";
import { jsonError, readJson, requireUser } from "@/lib/api";
import { talkBack } from "@/lib/ai/talk";
import { vitalityFromEntries } from "@/lib/growth";
import { workTypeLabel, type WorkType } from "@/lib/types";

type Params = { params: Promise<{ cropId: string }> };

interface TalkBody {
  entryId?: string;
}

interface EntryRow {
  id: string;
  created_at: string;
  content: string | null;
  work_type: WorkType | null;
  entry_images: { id: string }[];
}

/**
 * POST /api/crops/:id/talk — 방금 남긴 기록에 식물이 답한다.
 *
 * 기록 저장과 떼어 두었다. 말 한마디 기다리느라 저장이 늦어지면 안 된다.
 */
export async function POST(request: Request, { params }: Params) {
  const auth = await requireUser();
  if (!auth.ok) return auth.response;

  const { cropId } = await params;
  const body = await readJson<TalkBody>(request);

  const { data: crop } = await auth.supabase
    .from("crops")
    .select("id, crop_name")
    .eq("id", cropId)
    .maybeSingle();

  if (!crop) return jsonError("작물을 찾을 수 없어요.", 404);

  const { data: rows, error } = await auth.supabase
    .from("entries")
    .select("id, created_at, content, work_type, entry_images(id)")
    .eq("crop_id", cropId)
    .order("created_at", { ascending: true })
    .returns<EntryRow[]>();

  if (error) return jsonError(error.message, 500);

  const entries = (rows ?? []).map((row) => ({
    created_at: row.created_at,
    work_type: row.work_type,
    images: row.entry_images ?? [],
  }));

  const vitality = vitalityFromEntries(entries);

  // 답할 대상은 방금 쓴 기록. 안 주면 가장 최근 것.
  const target =
    (body?.entryId && (rows ?? []).find((r) => r.id === body.entryId)) ||
    (rows ?? []).at(-1);

  if (!target) return NextResponse.json({ reply: null });

  const reply = await talkBack({
    cropName: crop.crop_name,
    stage: vitality.stage,
    stageLabel: vitality.stageLabel,
    health: vitality.healthInfo.health,
    healthLabel: vitality.healthInfo.label,
    daysSinceWater: vitality.healthInfo.daysSinceWater,
    content: target.content,
    workLabel: workTypeLabel(target.work_type),
    hasPhoto: (target.entry_images ?? []).length > 0,
  });

  return NextResponse.json({
    reply,
    stage: vitality.stage,
    stageLabel: vitality.stageLabel,
    drops: vitality.drops,
    toNext: vitality.toNext,
  });
}
