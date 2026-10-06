import { TestResult } from '../models/test-result';
import { StatTone } from './ui/stat-card';

/** A short line of context under a stat, so numbers say whether they're good. */
export interface Hint {
  readonly text: string;
  readonly tone: StatTone;
}

export function speedHint(wpm: number, average: number, hasPrevious: boolean): Hint {
  if (!hasPrevious) return { text: 'First test', tone: 'neutral' };
  const delta = wpm - average;
  if (delta > 0) return { text: `▲ ${delta} above your avg`, tone: 'positive' };
  if (delta < 0) return { text: `▼ ${-delta} below your avg`, tone: 'negative' };
  return { text: 'Right at your avg', tone: 'neutral' };
}

export function accuracyHint(accuracy: number): Hint {
  if (accuracy >= 95) return { text: 'Great accuracy', tone: 'positive' };
  if (accuracy >= 90) return { text: 'Good, aim for 95%+', tone: 'neutral' };
  return { text: 'Slow down to cut errors', tone: 'negative' };
}

export function bestHint(wpm: number, best: number, hasPrevious: boolean): Hint {
  if (hasPrevious && wpm >= best) return { text: 'New personal best!', tone: 'positive' };
  if (!hasPrevious) return { text: 'Personal best', tone: 'neutral' };
  return { text: `Last test was ${best - wpm} WPM short`, tone: 'neutral' };
}

const STEADY_CONSISTENCY = 60;

/** One actionable next step for a counted run, most important problem first. */
export function resultTip(result: TestResult, isPersonalBest: boolean): string {
  if (isPersonalBest) return "New personal best! Go again while you're warmed up.";
  if (result.accuracy < 90 && result.backspaces === 0 && result.incorrectCharacters > 0) {
    return "You didn't fix any mistakes. Correcting as you go builds accuracy.";
  }
  if (result.accuracy < 90) return 'Slow down a little. Accuracy first; speed follows.';
  if (result.consistency < STEADY_CONSISTENCY) return 'Your pace was uneven. Aim for a steady rhythm over bursts.';
  if (result.accuracy >= 95) return 'Clean run. Try a longer test to build stamina.';
  return 'Solid run. Get accuracy to 95%+ before pushing for speed.';
}
