import { NextResponse } from "next/server";
import { jsonError, readJson, requireUser } from "@/lib/api";
import {
  WORK_TYPES,
  type Entry,
  type EntryType,
  type WorkType,
} from "@/lib/types";

interface CreateEntryBody {
  cropId?: string | null;
  content?: string | null;
  workType?: WorkType | null;
  imageUrls?: string[];
  visibility?: "private" | "public";
  type?: EntryType;
  /** 사용자가 고른 날짜. 비우면 지금 시각. */
  date?: string | null;
}

/**
 * POST /api/entries — 농사 기록 만들기 (명세 04)
 * 사진 또는 내용 중 하나만 있으면 저장된다.
 */
export async function POST(request: Request) {
  const auth = await requireUser();
  if (!auth.ok) return auth.response;

  const body = await readJson<CreateEntryBody>(request);
  if (!body) return jsonError("요청을 읽을 수 없어요.", 400);

  const content = body.content?.trim() || null;
  const imageUrls = (body.imageUrls ?? []).filter(Boolean);

  const workType = WORK_TYPES.some((w) => w.value === body.workType)
    ? body.workType
    : null;

  // 사진, 내용, 작업 중 하나만 있으면 된다.
  // '물 줬어요' 한 줄도 그 자체로 하나의 기록이다.
  if (!content && imageUrls.length === 0 && !workType) {
    return jsonError("사진, 내용, 작업 중 하나는 남겨주세요.", 400);
  }

  const createdAt = body.date ? new Date(`${body.date}T12:00:00`) : null;
  const hasValidDate = createdAt && !Number.isNaN(createdAt.getTime());

  // 기록과 사진을 한 번에 넣는다.
  // 사진만 있는 기록은 사진이 같은 트랜잭션에 들어가야 저장된다 (0004 마이그레이션).
  const { data, error } = await auth.supabase.rpc("create_entry_with_images", {
    p_crop_id: body.cropId || null,
    p_content: content,
    p_work_type: workType,
    p_visibility: body.visibility === "public" ? "public" : "private",
    p_type: body.type === "question" ? "question" : "diary",
    p_image_urls: imageUrls,
    p_created_at: hasValidDate ? createdAt.toISOString() : null,
  });

  if (error) return jsonError(error.message, 400);

  // 단일 composite 을 돌려주는 함수라 객체로 오지만, 배열로 와도 받게 둔다.
  const entry = (Array.isArray(data) ? data[0] : data) as Entry | null;
  if (!entry) return jsonError("기록을 저장하지 못했어요.", 500);

  return NextResponse.json({ entry }, { status: 201 });
}
