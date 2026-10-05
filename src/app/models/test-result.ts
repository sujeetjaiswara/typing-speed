import { Difficulty, TestDuration, TextType } from './test-config';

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
