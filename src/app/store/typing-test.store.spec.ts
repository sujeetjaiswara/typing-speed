import { TestBed } from '@angular/core/testing';
import { Clock } from '../core/clock';
import { TextService } from '../core/content/text.service';
import { ProgressStore } from './progress.store';
import { TypingTestStore } from './typing-test.store';

class FakeClock {
  time = 0;
  now = () => this.time;
  isoTimestamp = () => '2026-01-01T00:00:00.000Z';
  randomId = () => 'result-1';
}

describe('TypingTestStore', () => {
  let clock: FakeClock;
  let store: InstanceType<typeof TypingTestStore>;

  const advance = (ms: number) => {
    clock.time += ms;
    vi.advanceTimersByTime(ms);
  };

  beforeEach(async () => {
    vi.useFakeTimers();
    localStorage.clear();
    clock = new FakeClock();
    TestBed.configureTestingModule({ providers: [{ provide: Clock, useValue: clock }] });
    const text = TestBed.inject(TextService);
    text.generate = async () => 'the quick brown fox';
    text.generateSync = () => 'jumps over';
    store = TestBed.inject(TypingTestStore);
    await store.restart({ duration: 15 });
  });

  afterEach(() => {
    store.stop();
    vi.useRealTimers();
  });

  it('is idle and ready after loading text', () => {
    expect(store.status()).toBe('idle');
    expect(store.loadStatus()).toBe('ready');
    expect(store.remainingSeconds()).toBe(15);
    expect(store.nextChar()).toBe('t');
  });

  it('starts running on the first keystroke and tracks metrics', () => {
    store.input({ type: 'insert', text: 'thx' });
    expect(store.status()).toBe('running');
    expect(store.errors()).toBe(1);
    expect(store.lastKeystroke()).toMatchObject({ key: 'x', correct: false });
    advance(5000);
    expect(store.remainingSeconds()).toBe(10);
    expect(store.isWarning()).toBe(true);
  });

  it('records deletions as a backspace keystroke for the on-screen keyboard', () => {
    store.input({ type: 'insert', text: 'thx' });
    store.input({ type: 'deleteChar' });
    expect(store.lastKeystroke()).toMatchObject({ key: 'backspace', correct: true, seq: 2 });
  });

  it('extends the text when the typist nears the end', () => {
    store.input({ type: 'insert', text: 't' });
    expect(store.engine().target).toBe('the quick brown fox jumps over');
  });

  it('completes when time runs out and saves the result', () => {
    store.input({ type: 'insert', text: 'the ' });
    advance(15_000);
    expect(store.status()).toBe('completed');
    expect(store.result()?.wpm).toBe(3); // 4 chars / 5 / 0.25 min
    expect(TestBed.inject(ProgressStore).latest()?.id).toBe('result-1');

    store.input({ type: 'insert', text: 'q' });
    expect(store.engine().typed).toBe('the ');
  });

  it('pauses and resumes without losing time', () => {
    store.input({ type: 'insert', text: 't' });
    advance(2000);
    store.pause();
    advance(5000);
    store.input({ type: 'insert', text: 'h' });
    expect(store.engine().typed).toBe('t');
    store.resume();
    expect(store.remainingSeconds()).toBe(13);
  });

  it('ignores keystrokes past the deadline and finishes immediately', () => {
    store.input({ type: 'insert', text: 'the ' });
    clock.time += 15_050; // deadline passed, but no tick has run yet
    store.input({ type: 'insert', text: 'quick' });
    expect(store.status()).toBe('completed');
    expect(store.engine().typed).toBe('the ');
    expect(store.result()?.wpm).toBe(3);
  });

  it('does not resume after being stopped', () => {
    store.input({ type: 'insert', text: 't' });
    store.pause();
    store.stop();
    store.resume();
    advance(20_000);
    expect(store.status()).toBe('running');
    expect(TestBed.inject(ProgressStore).results()).toEqual([]);
  });

  it('aborts without saving', async () => {
    store.input({ type: 'insert', text: 't' });
    await store.abort();
    expect(store.status()).toBe('idle');
    expect(TestBed.inject(ProgressStore).results()).toEqual([]);
  });

  it('shows an error state when text fails to load', async () => {
    TestBed.inject(TextService).generate = () => Promise.reject(new Error('offline'));
    await store.restart();
    expect(store.loadStatus()).toBe('error');
  });

  it('ignores duration changes while running', () => {
    store.input({ type: 'insert', text: 't' });
    store.setDuration(60);
    expect(store.config().duration).toBe(15);
  });
});
