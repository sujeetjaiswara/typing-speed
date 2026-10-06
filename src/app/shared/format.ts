import { formatDate } from '@angular/common';

const DAY_MS = 24 * 60 * 60 * 1000;

/** "Today, 8:19 PM", "Yesterday, 5:00 PM", "Oct 5, 6:33 PM", or "Oct 5, 2025" for older years. */
export function formatRunDate(iso: string, nowMs: number, locale: string): string {
  const date = new Date(iso);
  const now = new Date(nowMs);
  const time = formatDate(date, 'h:mm a', locale);
  const startOfToday = new Date(now.getFullYear(), now.getMonth(), now.getDate()).getTime();
  if (date.getTime() >= startOfToday) return `Today, ${time}`;
  if (date.getTime() >= startOfToday - DAY_MS) return `Yesterday, ${time}`;
  if (date.getFullYear() === now.getFullYear()) return formatDate(date, 'MMM d, h:mm a', locale);
  return formatDate(date, 'MMM d, y', locale);
}

/** "30s" under a minute, "2 min" from a minute up. */
export function formatDuration(seconds: number): string {
  return seconds < 60 ? `${seconds}s` : `${seconds / 60} min`;
}

export function errorsPerMinute(incorrectCharacters: number, durationSeconds: number): number {
  return durationSeconds > 0 ? incorrectCharacters / (durationSeconds / 60) : 0;
}

export type AccuracyTone = 'ok' | 'fair' | 'poor';

/** Same thresholds as the home page's accuracy hint. */
export function accuracyTone(accuracy: number): AccuracyTone {
  if (accuracy >= 95) return 'ok';
  if (accuracy >= 90) return 'fair';
  return 'poor';
}
