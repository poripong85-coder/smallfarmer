import { NextResponse } from "next/server";
import { jsonError, readJson, requireUser } from "@/lib/api";
import { FARM_TYPES, type FarmType } from "@/lib/types";

interface CreateFarmBody {
  name?: string;
  region?: string;
  farmType?: FarmType;
  nickname?: string;
}

/** GET /api/farms — 내 농장 목록 */
export async function GET() {
  const auth = await requireUser();
  if (!auth.ok) return auth.response;

  const { data, error } = await auth.supabase
    .from("farms")
    .select("*")
    .order("created_at", { ascending: true });

  if (error) return jsonError(error.message, 500);
  return NextResponse.json({ farms: data });
}

/**
 * POST /api/farms — 농장 만들기 (명세 02)
 * 온보딩에서 닉네임/지역을 함께 받으므로 프로필도 같이 채운다.
 */
export async function POST(request: Request) {
  const auth = await requireUser();
  if (!auth.ok) return auth.response;

  const body = await readJson<CreateFarmBody>(request);
  const name = body?.name?.trim();
  if (!name) return jsonError("농장 이름을 입력해주세요.", 400);

  const region = body?.region?.trim() || null;
  const farmType: FarmType = FARM_TYPES.includes(body?.farmType as FarmType)
    ? (body!.farmType as FarmType)
    : "기타";

  // 닉네임과 농사지역은 로그인 이후 처음 한 번만 받는다 (명세 01).
  const profilePatch: Record<string, string> = {};
  if (body?.nickname?.trim()) profilePatch.nickname = body.nickname.trim();
  if (region) profilePatch.region = region;

  if (Object.keys(profilePatch).length > 0) {
    await auth.supabase.from("users").update(profilePatch).eq("id", auth.user.id);
  }

  const { data, error } = await auth.supabase
    .from("farms")
    .insert({ user_id: auth.user.id, name, region, farm_type: farmType })
    .select()
    .single();

  if (error) return jsonError(error.message, 500);
  return NextResponse.json({ farm: data }, { status: 201 });
}
