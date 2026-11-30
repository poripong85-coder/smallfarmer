import { NextResponse } from "next/server";
import { jsonError, readJson, requireUser } from "@/lib/api";

interface CreateCropBody {
  farmId?: string;
  cropName?: string;
  coverImageUrl?: string | null;
  plantedAt?: string | null;
  memo?: string | null;
}

/** GET /api/crops — 내 농장의 작물 목록 */
export async function GET() {
  const auth = await requireUser();
  if (!auth.ok) return auth.response;

  const { data, error } = await auth.supabase
    .from("crops")
    .select("*, farm:farms!inner(id, user_id, name)")
    .eq("farm.user_id", auth.user.id)
    .order("created_at", { ascending: true });

  if (error) return jsonError(error.message, 500);
  return NextResponse.json({ crops: data });
}

/** POST /api/crops — 작물 등록 (명세 03). 필수값은 작물명 하나뿐. */
export async function POST(request: Request) {
  const auth = await requireUser();
  if (!auth.ok) return auth.response;

  const body = await readJson<CreateCropBody>(request);
  const cropName = body?.cropName?.trim();
  if (!cropName) return jsonError("작물 이름을 입력해주세요.", 400);

  // farmId 를 주지 않으면 내 첫 농장에 넣는다.
  let farmId = body?.farmId;
  if (!farmId) {
    const { data: farm } = await auth.supabase
      .from("farms")
      .select("id")
      .eq("user_id", auth.user.id)
      .order("created_at", { ascending: true })
      .limit(1)
      .maybeSingle();

    if (!farm) return jsonError("먼저 농장을 만들어주세요.", 400);
    farmId = farm.id;
  }

  const { data, error } = await auth.supabase
    .from("crops")
    .insert({
      farm_id: farmId,
      crop_name: cropName,
      cover_image_url: body?.coverImageUrl || null,
      planted_at: body?.plantedAt || null,
      memo: body?.memo?.trim() || null,
    })
    .select()
    .single();

  // 남의 농장에 넣으려 하면 RLS 가 막는다.
  if (error) return jsonError(error.message, 400);
  return NextResponse.json({ crop: data }, { status: 201 });
}
