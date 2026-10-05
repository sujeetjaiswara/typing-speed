const CHARS_PER_WORD = 5;
const MS_PER_MINUTE = 60_000;

/** WPM = (characters / 5) / minutes (PRD §3). */
export function calculateWpm(characters: number, elapsedMs: number): number {
  if (elapsedMs <= 0 || characters <= 0) return 0;
  return characters / CHARS_PER_WORD / (elapsedMs / MS_PER_MINUTE);
}

/** Accuracy = correct / total typed × 100. 100 when nothing typed yet. */
export function calculateAccuracy(correct: number, total: number): number {
  if (total <= 0) return 100;
  return (correct / total) * 100;
}

/**
 * Consistency = 100 − coefficient of variation of per-second WPM samples, clamped to 0–100.
 * Steady typing scores high; bursty typing scores low.
 */
export function calculateConsistency(samples: readonly number[]): number {
  if (samples.length < 2) return 100;
  const mean = samples.reduce((sum, s) => sum + s, 0) / samples.length;
  if (mean === 0) return 0;
  const variance = samples.reduce((sum, s) => sum + (s - mean) ** 2, 0) / samples.length;
  const cv = Math.sqrt(variance) / mean;
  return Math.min(100, Math.max(0, 100 - cv * 100));
}
