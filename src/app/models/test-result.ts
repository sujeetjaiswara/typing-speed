import { Difficulty, isTestDuration, TestDuration, TextType } from './test-config';

/** Final, persisted outcome of a test (PRD §27). Raw keystrokes are never stored. */
export interface TestResult {
  readonly id: string;
  readonly duration: TestDuration;
  readonly wpm: number;
  readonly rawWpm: number;
  readonly accuracy: number;
  readonly correctCharacters: number;
  readonly incorrectCharacters: number;
  readonly backspaces: number;
  readonly peakWpm: number;
  readonly consistency: number;
  readonly textType: TextType;
  readonly difficulty: Difficulty;
  /** ISO-8601 timestamp. */
  readonly completedAt: string;
}

/** Below this accuracy a run is treated as abandoned or key-mashed and kept out of stats. */
export const MIN_VALID_ACCURACY = 50;

export function isValidResult(result: TestResult): boolean {
  return result.accuracy >= MIN_VALID_ACCURACY;
}

const NUMERIC_FIELDS = [
  'wpm',
  'rawWpm',
  'accuracy',
  'correctCharacters',
  'incorrectCharacters',
  'backspaces',
  'peakWpm',
  'consistency',
] as const satisfies readonly (keyof TestResult)[];

const DIFFICULTIES: readonly Difficulty[] = ['easy', 'medium', 'hard'];

/** Shape check for results from outside the app, e.g. an imported backup file. */
export function isTestResult(value: unknown): value is TestResult {
  if (typeof value !== 'object' || value === null) return false;
  const r = value as Record<string, unknown>;
  return (
    typeof r['id'] === 'string' &&
    isTestDuration(r['duration']) &&
    NUMERIC_FIELDS.every((field) => typeof r[field] === 'number' && Number.isFinite(r[field])) &&
    r['textType'] === 'words' &&
    DIFFICULTIES.includes(r['difficulty'] as Difficulty) &&
    typeof r['completedAt'] === 'string' &&
    !Number.isNaN(Date.parse(r['completedAt']))
  );
}
