import type { DayOfWeek } from '../types/growth';

export const DAY_ORDER: DayOfWeek[] = ['mon', 'tue', 'wed', 'thu', 'fri', 'sat', 'sun'];

export const DAY_LABELS: Record<DayOfWeek, string> = {
  mon: '월요일',
  tue: '화요일',
  wed: '수요일',
  thu: '목요일',
  fri: '금요일',
  sat: '토요일',
  sun: '일요일',
};

export const DAY_SHORT_LABELS: Record<DayOfWeek, string> = {
  mon: '월',
  tue: '화',
  wed: '수',
  thu: '목',
  fri: '금',
  sat: '토',
  sun: '일',
};

export const DAY_THEMES: Record<DayOfWeek, string> = {
  mon: '새로운 한 주 시작',
  tue: '기본기 향상',
  wed: '생각과 표현',
  thu: '실력 성장',
  fri: '한 주 복습',
  sat: '꿈을 향한 도전',
  sun: '휴식과 다음 주 준비',
};

/** Returns current YYYY-MM-DD in Asia/Seoul timezone */
export function getKstTodayString(now: Date = new Date()): string {
  const parts = new Intl.DateTimeFormat('en-CA', {
    timeZone: 'Asia/Seoul',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).formatToParts(now);

  const y = parts.find((p) => p.type === 'year')?.value ?? '2026';
  const m = parts.find((p) => p.type === 'month')?.value ?? '01';
  const d = parts.find((p) => p.type === 'day')?.value ?? '01';
  return `${y}-${m}-${d}`;
}

/** Parse YYYY-MM-DD as UTC noon to avoid local DST/timezone offset bugs */
export function parseDateStr(dateStr: string): Date {
  const [y, m, d] = dateStr.split('-').map(Number);
  return new Date(Date.UTC(y, (m || 1) - 1, d || 1, 12, 0, 0));
}

export function formatDateStr(date: Date): string {
  const y = date.getUTCFullYear();
  const m = String(date.getUTCMonth() + 1).padStart(2, '0');
  const d = String(date.getUTCDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function addDays(dateStr: string, delta: number): string {
  const dt = parseDateStr(dateStr);
  dt.setUTCDate(dt.getUTCDate() + delta);
  return formatDateStr(dt);
}

export function getDayOfWeekFromDate(dateStr: string): DayOfWeek {
  const dt = parseDateStr(dateStr);
  const jsDay = dt.getUTCDay(); // 0=Sun, 1=Mon...6=Sat
  const map: DayOfWeek[] = ['sun', 'mon', 'tue', 'wed', 'thu', 'fri', 'sat'];
  return map[jsDay];
}

/** Returns Monday YYYY-MM-DD of the week containing dateStr */
export function getWeekStartMonday(dateStr: string): string {
  const dow = getDayOfWeekFromDate(dateStr);
  const offset = DAY_ORDER.indexOf(dow);
  return addDays(dateStr, -offset);
}

/** Returns array of 7 YYYY-MM-DD strings (Mon..Sun) for the week offset (0=this week, -1=last, +1=next) */
export function getWeekDates(baseDateStr: string, weekOffset = 0): Array<{ date: string; dayOfWeek: DayOfWeek }> {
  const monday = addDays(getWeekStartMonday(baseDateStr), weekOffset * 7);
  return DAY_ORDER.map((dayOfWeek, idx) => ({
    date: addDays(monday, idx),
    dayOfWeek,
  }));
}

export function formatKoreanDate(dateStr: string): string {
  const [y, m, d] = dateStr.split('-').map(Number);
  const dow = DAY_LABELS[getDayOfWeekFromDate(dateStr)];
  return `${y}년 ${m}월 ${d}일 ${dow}`;
}

export function formatShortMonthDay(dateStr: string): string {
  const [, m, d] = dateStr.split('-').map(Number);
  return `${m}/${d}`;
}

/** Compare dateStr against KST today: -1 past, 0 today, 1 future */
export function compareWithToday(dateStr: string, todayStr: string = getKstTodayString()): -1 | 0 | 1 {
  if (dateStr < todayStr) return -1;
  if (dateStr > todayStr) return 1;
  return 0;
}

/** Get calendar grid dates for a given year and 1-indexed month (Sun..Sat or Mon..Sun) */
export function getMonthCalendarCells(year: number, month1: number): Array<{ date: string; inMonth: boolean }> {
  const firstStr = `${year}-${String(month1).padStart(2, '0')}-01`;
  const firstDate = parseDateStr(firstStr);
  const startJsDay = firstDate.getUTCDay(); // 0=Sun
  const startDateStr = addDays(firstStr, -startJsDay);

  const cells: Array<{ date: string; inMonth: boolean }> = [];
  for (let i = 0; i < 42; i++) {
    const d = addDays(startDateStr, i);
    const m = Number(d.split('-')[1]);
    cells.push({ date: d, inMonth: m === month1 });
  }
  return cells;
}

export function getMonthRange(year: number, month1: number): { start: string; end: string } {
  const start = `${year}-${String(month1).padStart(2, '0')}-01`;
  const nextMonth = month1 === 12 ? new Date(Date.UTC(year + 1, 0, 1, 12)) : new Date(Date.UTC(year, month1, 1, 12));
  nextMonth.setUTCDate(nextMonth.getUTCDate() - 1);
  return { start, end: formatDateStr(nextMonth) };
}
