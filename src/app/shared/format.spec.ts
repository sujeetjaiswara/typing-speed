import { accuracyTone, errorsPerMinute, formatDuration, formatRunDate } from './format';

describe('formatting', () => {
  const now = new Date(2026, 9, 6, 21, 0).getTime();
  const at = (...args: [number, number, number, number, number]) => new Date(...args).toISOString();

  it('formats run dates relative to now', () => {
    expect(formatRunDate(at(2026, 9, 6, 20, 19), now, 'en-US')).toBe('Today, 8:19 PM');
    expect(formatRunDate(at(2026, 9, 5, 18, 33), now, 'en-US')).toBe('Yesterday, 6:33 PM');
    expect(formatRunDate(at(2026, 9, 1, 9, 5), now, 'en-US')).toBe('Oct 1, 9:05 AM');
    expect(formatRunDate(at(2025, 11, 31, 9, 5), now, 'en-US')).toBe('Dec 31, 2025');
  });

  it('formats durations', () => {
    expect(formatDuration(30)).toBe('30s');
    expect(formatDuration(60)).toBe('1 min');
    expect(formatDuration(120)).toBe('2 min');
  });

  it('normalizes errors to a per-minute rate', () => {
    expect(errorsPerMinute(10, 30)).toBe(20);
    expect(errorsPerMinute(10, 120)).toBe(5);
  });

  it('grades accuracy', () => {
    expect(accuracyTone(96)).toBe('ok');
    expect(accuracyTone(92)).toBe('fair');
    expect(accuracyTone(40)).toBe('poor');
  });
});
