/**
 * 주간 랭킹의 주. 한국 시간 월요일 0시에 바뀌는 ISO 주 (예: 2026-W48).
 * 앱과 서버가 같은 주를 쓰도록 여기 하나로 둔다.
 */
const DAY = 86_400_000;
const KST = 9 * 3_600_000;

export function weekKey(at: Date = new Date()): string {
  const k = new Date(at.getTime() + KST);
  const d = new Date(Date.UTC(k.getUTCFullYear(), k.getUTCMonth(), k.getUTCDate()));
  const dow = d.getUTCDay() || 7;
  d.setUTCDate(d.getUTCDate() + 4 - dow);
  const yearStart = Date.UTC(d.getUTCFullYear(), 0, 1);
  const week = Math.ceil(((d.getTime() - yearStart) / DAY + 1) / 7);
  return `${d.getUTCFullYear()}-W${String(week).padStart(2, '0')}`;
}

/** 지난주 */
export const lastWeekKey = (at: Date = new Date()) => weekKey(new Date(at.getTime() - 7 * DAY));

/** 그 주 월요일 정오(UTC). 주 문자열을 날짜로 바꿀 때 쓴다 */
export function weekStart(week: string): Date {
  const [y, w] = week.split('-W').map(Number) as [number, number];
  const jan4 = new Date(Date.UTC(y, 0, 4, 12));
  const monday = jan4.getTime() - ((jan4.getUTCDay() || 7) - 1) * DAY;
  return new Date(monday + (w - 1) * 7 * DAY);
}

/** 그 주의 바로 앞 주 */
export const prevWeek = (week: string) => weekKey(new Date(weekStart(week).getTime() - 7 * DAY));
