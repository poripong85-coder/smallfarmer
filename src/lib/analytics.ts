// 명세 22장 — Analytics 이벤트.
// MVP 에서는 서버 로그로만 남긴다. 추후 Amplitude / GA4 등으로 바꾼다.

export type AnalyticsEvent =
  | "sign_up"
  | "farm_created"
  | "crop_created"
  | "entry_created"
  | "photo_uploaded"
  | "ai_question_created"
  | "ai_answer_viewed"
  | "entry_public_enabled"
  | "feed_reaction_created"
  | "farm_followed";

export function track(
  event: AnalyticsEvent,
  props: Record<string, unknown> = {},
): void {
  // 기록이 실패해도 사용자 행동은 막지 않는다.
  try {
    const body = JSON.stringify({ event, props });
    if (typeof navigator !== "undefined" && navigator.sendBeacon) {
      navigator.sendBeacon("/api/analytics", new Blob([body], { type: "application/json" }));
      return;
    }
    void fetch("/api/analytics", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body,
      keepalive: true,
    });
  } catch {
    // 무시
  }
}
