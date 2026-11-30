import { NextResponse } from "next/server";
import { jsonError, readJson, requireUser } from "@/lib/api";
import type { CropStatus } from "@/lib/types";

type Params = { params: Promise<{ cropId: string }> };

/** GET /api/crops/:id */
export async function GET(_request: Request, { params }: Params) {
  const auth = await requireUser();
  if (!auth.ok) return auth.response;

  const { cropId } = await params;
  const { data, error } = await auth.supabase
    .from("crops")
    .select("*")
    .eq("id", cropId)
    .maybeSingle();

  if (error) return jsonError(error.message, 500);
  if (!data) return jsonError("작물을 찾을 수 없어요.", 404);
  return NextResponse.json({ crop: data });
}

interface PatchCropBody {
  cropName?: string;
  coverImageUrl?: string | null;
  plantedAt?: string | null;
  memo?: string | null;
  status?: CropStatus;
}

/** PATCH /api/crops/:id */
export async function PATCH(request: Request, { params }: Params) {
  const auth = await requireUser();
  if (!auth.ok) return auth.response;

  const { cropId } = await params;
  const body = await readJson<PatchCropBody>(request);
  if (!body) return jsonError("요청을 읽을 수 없어요.", 400);

  const patch: Record<string, unknown> = {};
  if (body.cropName?.trim()) patch.crop_name = body.cropName.trim();
  if (body.coverImageUrl !== undefined) patch.cover_image_url = body.coverImageUrl;
  if (body.plantedAt !== undefined) patch.planted_at = body.plantedAt || null;
  if (body.memo !== undefined) patch.memo = body.memo?.trim() || null;
  if (body.status === "growing" || body.status === "finished") {
    patch.status = body.status;
  }

  if (Object.keys(patch).length === 0) {
    return jsonError("바꿀 내용이 없어요.", 400);
  }

  const { data, error } = await auth.supabase
    .from("crops")
    .update(patch)
    .eq("id", cropId)
    .select()
    .maybeSingle();

  if (error) return jsonError(error.message, 400);
  if (!data) return jsonError("작물을 찾을 수 없어요.", 404);
  return NextResponse.json({ crop: data });
}
