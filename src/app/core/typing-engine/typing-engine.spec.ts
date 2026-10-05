import {
  applyInput,
  charStateAt,
  createEngine,
  extendTarget,
  getMetrics,
  recordSample,
  shiftTime,
  summarize,
} from './typing-engine';

const type = (text: string) => ({ type: 'insert', text }) as const;

describe('typing engine', () => {
  it('starts idle with the cursor on the first character', () => {
    const state = createEngine('the cat');
    expect(state.startedAt).toBeNull();
    expect(charStateAt(state, 0)).toBe('current');
    expect(charStateAt(state, 1)).toBe('untyped');
  });

  it('starts the clock on the first character only', () => {
    const state = applyInput(createEngine('the'), type('t'), 500);
    expect(state.startedAt).toBe(500);
    expect(applyInput(state, type('h'), 900).startedAt).toBe(500);
  });

  it('marks correct and incorrect characters', () => {
    const state = applyInput(createEngine('the'), type('tx'), 0);
    expect(charStateAt(state, 0)).toBe('correct');
    expect(charStateAt(state, 1)).toBe('incorrect');
    expect(charStateAt(state, 2)).toBe('current');
  });

  it('keeps counting errors after they are corrected', () => {
    let state = applyInput(createEngine('the'), type('tx'), 0);
    state = applyInput(state, { type: 'deleteChar' }, 10);
    state = applyInput(state, type('he'), 20);
    const metrics = getMetrics(state, 60_000);
    expect(metrics.errors).toBe(1);
    expect(metrics.correctChars).toBe(3);
    expect(metrics.accuracy).toBe(75);
    expect(state.backspaces).toBe(1);
  });

  it('deletes back to the start of the previous word', () => {
    let state = applyInput(createEngine('one two three'), type('one tw'), 0);
    state = applyInput(state, { type: 'deleteWord' }, 1);
    expect(state.typed).toBe('one ');
    state = applyInput(state, { type: 'deleteWord' }, 2);
    expect(state.typed).toBe('');
  });

  it('ignores deletion with nothing typed', () => {
    const state = createEngine('a');
    expect(applyInput(state, { type: 'deleteChar' }, 0)).toBe(state);
  });

  it('normalizes whitespace input to a space', () => {
    const state = applyInput(createEngine('a b'), type('a\n'), 0);
    expect(state.typed).toBe('a ');
    expect(state.correctKeystrokes).toBe(2);
  });

  it('stops accepting input at the end of the target', () => {
    const state = applyInput(createEngine('ab'), type('abc'), 0);
    expect(state.typed).toBe('ab');
    expect(state.keystrokes).toBe(2);
  });

  it('shifts the clock to exclude paused time', () => {
    const state = shiftTime(applyInput(createEngine('ab'), type('a'), 100), 50);
    expect(state.startedAt).toBe(150);
    expect(state.lastSample?.at).toBe(150);
    expect(shiftTime(createEngine('a'), 50).startedAt).toBeNull();
  });

  it('extends the target with more words', () => {
    expect(extendTarget(createEngine('a'), 'b').target).toBe('a b');
  });

  it('computes WPM from correct characters', () => {
    const state = applyInput(createEngine('hello world'), type('hello world'), 0);
    // 11 chars / 5 = 2.2 words in 0.1 min = 22 WPM
    expect(getMetrics(state, 6_000).wpm).toBeCloseTo(22);
  });

  it('samples once per second and summarizes peak and consistency', () => {
    let state = applyInput(createEngine('a'.repeat(20)), type('aaaaa'), 0);
    state = recordSample(state, 500);
    expect(state.samples).toHaveLength(0);
    state = recordSample(state, 1000);
    state = applyInput(state, type('aaaaa'), 1500);
    state = recordSample(state, 2000);
    expect(state.samples).toEqual([60, 60]);

    const summary = summarize(state, 2000);
    expect(summary.wpm).toBe(60);
    expect(summary.peakWpm).toBe(60);
    expect(summary.consistency).toBe(100);
  });
});
