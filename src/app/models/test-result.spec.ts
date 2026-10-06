import { isTestResult } from './test-result';

const valid = {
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
};

describe('isTestResult', () => {
  it('accepts a stored result', () => {
    expect(isTestResult(valid)).toBe(true);
  });

  it('rejects malformed data', () => {
    expect(isTestResult(null)).toBe(false);
    expect(isTestResult({ ...valid, duration: 45 })).toBe(false);
    expect(isTestResult({ ...valid, wpm: '40' })).toBe(false);
    expect(isTestResult({ ...valid, completedAt: 'yesterday' })).toBe(false);
  });
});
