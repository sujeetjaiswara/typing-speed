export const TEST_DURATIONS = [15, 30, 60, 120] as const;

export type TestDuration = (typeof TEST_DURATIONS)[number];

export type Difficulty = 'easy' | 'medium' | 'hard';

export type TextType = 'words';

export interface TestConfig {
  readonly duration: TestDuration;
  readonly difficulty: Difficulty;
  readonly textType: TextType;
}

export const DEFAULT_TEST_CONFIG: TestConfig = {
  duration: 30,
  difficulty: 'easy',
  textType: 'words',
};

export function isTestDuration(value: unknown): value is TestDuration {
  return TEST_DURATIONS.includes(value as TestDuration);
}
