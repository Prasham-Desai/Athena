/**
 * The study day.
 *
 * A day in Athena runs from midnight to midnight in India (IST, UTC+5:30, no
 * daylight saving), whatever the clock of the device or the server says. Every
 * "today", daily total and streak must come from here: `toISOString()` gives
 * the UTC date, which only changes at 5:30 AM in India.
 */

const IST_OFFSET_MINUTES = 330;
const MINUTE_MS = 60_000;
export const DAY_MS = 86_400_000;

/**
 * SQLite modifier that moves a stored UTC timestamp to IST before taking its
 * date: `date(completed_at, ${IST_SQL_OFFSET})`.
 */
export const IST_SQL_OFFSET = `'+${IST_OFFSET_MINUTES} minutes'`;

/** Any stored moment as epoch ms; NaN when it cannot be read. */
export function toMs(at: Date | number | string): number {
  if (typeof at === 'number') return at;
  if (typeof at !== 'string') return at.getTime();
  // SQLite's CURRENT_TIMESTAMP is UTC but carries no marker: "2026-12-24 19:05:00".
  return Date.parse(/^\d{4}-\d{2}-\d{2} \d{2}:\d{2}/.test(at) ? `${at.replace(' ', 'T')}Z` : at);
}

/** The study day (YYYY-MM-DD) a moment falls on; '' for a missing or unreadable one. */
export function studyDay(at: Date | number | string | null | undefined = Date.now()): string {
  if (at === null || at === '') return '';
  // Already a plain day.
  if (typeof at === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(at)) return at;
  const ms = toMs(at);
  if (Number.isNaN(ms)) return '';
  return new Date(ms + IST_OFFSET_MINUTES * MINUTE_MS).toISOString().slice(0, 10);
}

/** The moment (epoch ms) the study day containing `at` ends: the next midnight in India. */
export function endOfStudyDay(at: Date | number | string = Date.now()): number {
  return Date.parse(`${studyDay(at)}T00:00:00Z`) - IST_OFFSET_MINUTES * MINUTE_MS + DAY_MS;
}

/** The hour (0-23) it is in India. */
export function studyHour(at: number = Date.now()): number {
  return new Date(at + IST_OFFSET_MINUTES * MINUTE_MS).getUTCHours();
}

export type Period = 'today' | 'week' | 'month';

/** Whether a day (YYYY-MM-DD) is in the same day, Monday-to-Sunday week or calendar month as `today`. */
export function isInPeriod(day: string | null | undefined, period: Period, today: string = studyDay()): boolean {
  const date = (day || '').slice(0, 10);
  if (!date) return false;
  if (period === 'today') return date === today;
  if (period === 'month') return date.slice(0, 7) === today.slice(0, 7);
  const daysSinceMonday = (new Date(today).getUTCDay() + 6) % 7;
  const daysAfterMonday = (Date.parse(date) - Date.parse(today)) / DAY_MS + daysSinceMonday;
  return daysAfterMonday >= 0 && daysAfterMonday < 7;
}

/** The moment (epoch ms) of a day and a 24-hour time in India. */
export function studyMoment(day: string, time: string): number {
  return Date.parse(`${day}T${time}:00Z`) - IST_OFFSET_MINUTES * MINUTE_MS;
}
