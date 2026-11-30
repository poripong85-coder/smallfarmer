import { NextResponse } from "next/server";
import { jsonError, readJson, requireUser } from "@/lib/api";
import { askAboutCrop } from "@/lib/ai/answer";

interface CropQuestionBody {
  cropId?: string;
  imageUrls?: string[];
  question?: string | null;
  visibility?: "private" | "public";
}

/**
 * 사진은 우리 스토리지에 올라온 '내 폴더' 것만 받는다.
 * 임의의 외부 URL 을 그대로 모델에 넘기지 않기 위해서다.
 */
function isOwnPhotoUrl(url: string, userId: string): boolean {
  try {
    const parsed = new URL(url);
    const base = new URL(process.env.NEXT_PUBLIC_SUPABASE_URL!);
    return (
      parsed.protocol === "https:" &&
      parsed.host === base.host &&
      parsed.pathname.includes("/crop-photos/") &&
      parsed.pathname.includes(`/users/${userId}/`)
    );
  } catch {
    return false;
  }
}

/** POST /api/ai/crop-question — 사진으로 물어보기 (명세 05, 06) */
export async function POST(request: Request) {
  const auth = await requireUser();
  if (!auth.ok) return auth.response;

  const body = await readJson<CropQuestionBody>(request);
  if (!body?.cropId) return jsonError("작물을 선택해주세요.", 400);

  const imageUrls = (body.imageUrls ?? []).filter((url) =>
    isOwnPhotoUrl(url, auth.user.id),
  );
  if (imageUrls.length === 0) {
    return jsonError("사진을 한 장 올려주세요.", 400);
  }

  // 내 작물인지 확인 (RLS 로도 막히지만 안내 메시지를 위해 먼저 본다)
  const { data: crop } = await auth.supabase
    .from("crops")
    .select("id, crop_name, planted_at")
    .eq("id", body.cropId)
    .maybeSingle();

  if (!crop) return jsonError("작물을 찾을 수 없어요.", 404);

  const { data: profile } = await auth.supabase
    .from("users")
    .select("region")
    .eq("id", auth.user.id)
    .maybeSingle();

  // 1. 먼저 질문을 기록으로 남긴다. 답변이 실패해도 사진과 질문은 남는다.
  //    기록과 사진은 한 트랜잭션에 넣는다 (0004 마이그레이션).
  const { data: entryData, error: entryError } = await auth.supabase.rpc(
    "create_entry_with_images",
    {
      p_crop_id: crop.id,
      p_content: body.question?.trim() || null,
      p_work_type: "problem",
      p_visibility: body.visibility === "public" ? "public" : "private",
      p_type: "question",
      p_image_urls: imageUrls,
      p_created_at: null,
    },
  );

  if (entryError) return jsonError(entryError.message, 400);

  const entry = (
    Array.isArray(entryData) ? entryData[0] : entryData
  ) as { id: string } | null;
  if (!entry) return jsonError("질문을 저장하지 못했어요.", 500);

  // 2. AI 에게 물어본다.
  let answer;
  let model: string;
  try {
    const result = await askAboutCrop({
      cropName: crop.crop_name,
      imageUrls,
      question: body.question,
      plantedAt: crop.planted_at,
      region: profile?.region ?? null,
    });
    answer = result.answer;
    model = result.model;
  } catch (error) {
    console.error("[ai/crop-question]", error);
    // 기록은 이미 남았으니 지우지 않는다. 사용자에게는 다시 시도하도록 안내한다.
    return NextResponse.json(
      {
        error: "지금은 답변을 가져오지 못했어요. 잠시 후 다시 시도해주세요.",
        entryId: entry.id,
      },
      { status: 503 },
    );
  }

  // 3. 답변을 기록에 붙여 저장한다 (명세 12장 플로우).
  const { data: saved, error: answerError } = await auth.supabase
    .from("ai_answers")
    .insert({
      entry_id: entry.id,
      summary: answer.summary,
      possible_causes_json: answer.possible_causes,
      checks_json: answer.checks,
      actions_json: answer.actions,
      warning: answer.warning,
      model,
    })
    .select()
    .single();

  if (answerError) return jsonError(answerError.message, 500);

  return NextResponse.json(
    { entryId: entry.id, cropId: crop.id, answer, aiAnswerId: saved.id },
    { status: 201 },
  );
}
