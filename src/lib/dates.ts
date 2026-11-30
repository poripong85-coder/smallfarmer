// 날짜 표시 — 부모님 세대가 읽기 쉬운 형태로만 쓴다.

/** 심은 날로부터 며칠째인지. 심은 날이 없으면 null. */
export function daysSincePlanted(plantedAt: string | null): number | null {
  if (!plantedAt) return null;
  const planted = new Date(`${plantedAt}T00:00:00`);
  if (Number.isNaN(planted.getTime())) return null;

  const today = new Date();
  const startOfToday = new Date(
    today.getFullYear(),
    today.getMonth(),
    today.getDate(),
  );
  const diffMs = startOfToday.getTime() - planted.getTime();
  return Math.max(0, Math.floor(diffMs / 86_400_000));
}

/** "심은 지 62일" / 심은 날이 없으면 "기르는 중" */
export function growingLabel(plantedAt: string | null): string {
  const days = daysSincePlanted(plantedAt);
  return days === null ? "기르는 중" : `심은 지 ${days}일`;
}

/** "2026.07.15" */
export function formatDate(value: string | null): string {
  if (!value) return "";
  const d = new Date(value.length === 10 ? `${value}T00:00:00` : value);
  if (Number.isNaN(d.getTime())) return "";
  const mm = String(d.getMonth() + 1).padStart(2, "0");
  const dd = String(d.getDate()).padStart(2, "0");
  return `${d.getFullYear()}.${mm}.${dd}`;
}

/** 타임라인 머리글용 "9월 15일" */
export function formatDayLabel(value: string): string {
  const d = new Date(value);
  if (Number.isNaN(d.getTime())) return "";
  return `${d.getMonth() + 1}월 ${d.getDate()}일`;
}

/** <input type="date"> 기본값 */
export function todayInputValue(): string {
  const now = new Date();
  const mm = String(now.getMonth() + 1).padStart(2, "0");
  const dd = String(now.getDate()).padStart(2, "0");
  return `${now.getFullYear()}-${mm}-${dd}`;
}
