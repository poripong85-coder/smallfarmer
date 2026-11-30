import { NextResponse } from "next/server";

/**
 * POST /api/analytics — 명세 22장 이벤트 수집 자리.
 * MVP 에서는 서버 로그로만 남긴다.
 */
export async function POST(request: Request) {
  try {
    const { event, props } = (await request.json()) as {
      event?: string;
      props?: Record<string, unknown>;
    };
    if (event) {
      console.log("[analytics]", event, JSON.stringify(props ?? {}));
    }
  } catch {
    // 수집 실패가 사용자 행동을 막으면 안 된다.
  }
  return NextResponse.json({ ok: true });
}
