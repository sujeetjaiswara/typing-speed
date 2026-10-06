import { TestResult } from '../models/test-result';
import { resultTip } from './result-insights';

const result = (overrides: Partial<TestResult>): TestResult => ({
  id: 'r',
  duration: 30,
  wpm: 40,
  rawWpm: 42,
  accuracy: 96,
  correctCharacters: 100,
  incorrectCharacters: 4,
  backspaces: 3,
  peakWpm: 50,
  consistency: 80,
  textType: 'words',
  difficulty: 'easy',
  completedAt: '2026-01-01T00:00:00.000Z',
  ...overrides,
});

describe('resultTip', () => {
  it('celebrates a personal best first', () => {
    expect(resultTip(result({ accuracy: 70 }), true)).toContain('personal best');
  });

  it('flags uncorrected mistakes before general accuracy advice', () => {
    expect(resultTip(result({ accuracy: 80, backspaces: 0 }), false)).toContain("didn't fix");
    expect(resultTip(result({ accuracy: 80 }), false)).toContain('Slow down');
  });

  it('flags uneven pace, then praises clean runs', () => {
    expect(resultTip(result({ consistency: 40 }), false)).toContain('uneven');
    expect(resultTip(result({}), false)).toContain('Clean run');
    expect(resultTip(result({ accuracy: 92 }), false)).toContain('95%');
  });
});
