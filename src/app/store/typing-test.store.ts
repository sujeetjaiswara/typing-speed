import { computed, inject } from '@angular/core';
import { patchState, signalStore, withComputed, withHooks, withMethods, withProps, withState } from '@ngrx/signals';
import { Clock } from '../core/clock';
import { TextService } from '../core/content/text.service';
import {
  applyInput,
  charStateAt,
  createEngine,
  elapsedMs,
  EngineState,
  extendTarget,
  getMetrics,
  recordSample,
  shiftTime,
  summarize,
  TypingInput,
} from '../core/typing-engine/typing-engine';
import { DEFAULT_TEST_CONFIG, TestConfig, TestDuration } from '../models/test-config';
import { TestResult } from '../models/test-result';
import { LoadStatus, RenderedWord, TestStatus } from '../models/typing';
import { ProgressStore } from './progress.store';

const INITIAL_WORDS = 80;
const EXTEND_WORDS = 40;
/** Extend the text when fewer than this many characters remain. */
const EXTEND_THRESHOLD = 80;
const TICK_MS = 100;
/** Floor for live WPM so the first keystrokes don't show absurd spikes. */
const MIN_LIVE_ELAPSED_MS = 1000;
const WARNING_MS = 10_000;
const CRITICAL_MS = 5_000;

export interface LastKeystroke {
  readonly key: string;
  readonly correct: boolean;
  /** Increments per keystroke so repeated identical keys still re-trigger feedback. */
  readonly seq: number;
}

interface TypingTestState {
  readonly config: TestConfig;
  readonly status: TestStatus;
  readonly loadStatus: LoadStatus;
  readonly engine: EngineState;
  readonly now: number;
  readonly lastKeystroke: LastKeystroke | null;
  readonly result: TestResult | null;
}

const initialState: TypingTestState = {
  config: DEFAULT_TEST_CONFIG,
  status: 'idle',
  loadStatus: 'loading',
  engine: createEngine(''),
  now: 0,
  lastKeystroke: null,
  result: null,
};

export const TypingTestStore = signalStore(
  { providedIn: 'root' },
  withState(initialState),
  withProps(() => ({
    _clock: inject(Clock),
    _text: inject(TextService),
    _progress: inject(ProgressStore),
    _timer: { id: null as ReturnType<typeof setInterval> | null },
    /** Guards against a stale text load finishing after a newer restart. */
    _loadToken: { value: 0 },
    _pausedAt: { value: null as number | null },
  })),
  withComputed(({ config, engine, now }) => {
    const durationMs = computed(() => config().duration * 1000);
    const elapsed = computed(() => Math.min(elapsedMs(engine(), now()), durationMs()));
    const metrics = computed(() => getMetrics(engine(), Math.max(elapsed(), MIN_LIVE_ELAPSED_MS)));
    const remainingMs = computed(() => durationMs() - elapsed());
    return {
      elapsed,
      remainingMs,
      remainingSeconds: computed(() => Math.ceil(remainingMs() / 1000)),
      isWarning: computed(() => remainingMs() <= WARNING_MS),
      isCritical: computed(() => remainingMs() <= CRITICAL_MS),
      wpm: computed(() => (engine().startedAt === null ? 0 : Math.round(metrics().wpm))),
      accuracy: computed(() => Math.round(metrics().accuracy)),
      errors: computed(() => metrics().errors),
      nextChar: computed(() => engine().target[engine().typed.length] ?? null),
      words: computed(() => renderWords(engine())),
    };
  }),
  withMethods((store) => {
    const stopTimer = () => {
      if (store._timer.id !== null) clearInterval(store._timer.id);
      store._timer.id = null;
    };

    const finish = () => {
      stopTimer();
      const engine = store.engine();
      const summary = summarize(engine, store.config().duration * 1000);
      const result: TestResult = {
        id: store._clock.randomId(),
        duration: store.config().duration,
        wpm: Math.round(summary.wpm),
        rawWpm: Math.round(summary.rawWpm),
        accuracy: Math.round(summary.accuracy * 10) / 10,
        correctCharacters: summary.correctChars,
        incorrectCharacters: summary.errors,
        backspaces: summary.backspaces,
        peakWpm: Math.round(summary.peakWpm),
        consistency: Math.round(summary.consistency),
        textType: store.config().textType,
        difficulty: store.config().difficulty,
        completedAt: store._clock.isoTimestamp(),
      };
      store._progress.add(result);
      patchState(store, { status: 'completed', result });
    };

    const tick = () => {
      const now = store._clock.now();
      patchState(store, { now, engine: recordSample(store.engine(), now) });
      if (store.remainingMs() <= 0) finish();
    };

    const startTimer = () => {
      stopTimer();
      store._timer.id = setInterval(tick, TICK_MS);
    };

    /** Loads fresh text and returns to idle. */
    const restart = async (config: Partial<TestConfig> = {}) => {
      stopTimer();
      store._pausedAt.value = null;
      const token = ++store._loadToken.value;
      const nextConfig = { ...store.config(), ...config };
      patchState(store, {
        config: nextConfig,
        status: 'idle',
        loadStatus: 'loading',
        lastKeystroke: null,
        result: null,
        now: 0,
      });
      try {
        const text = await store._text.generate(INITIAL_WORDS, nextConfig.difficulty);
        if (token !== store._loadToken.value) return;
        patchState(store, { engine: createEngine(text), loadStatus: 'ready' });
      } catch {
        if (token !== store._loadToken.value) return;
        patchState(store, { loadStatus: 'error' });
      }
    };

    return {
      restart,
      setDuration(duration: TestDuration): void {
        if (store.status() === 'running') return;
        void restart({ duration });
      },
      input(input: TypingInput): void {
        if (store.status() === 'completed' || store.loadStatus() !== 'ready') return;
        if (store._pausedAt.value !== null) return;
        const now = store._clock.now();
        // Time may have run out since the last tick; don't count keystrokes past the deadline.
        if (store.status() === 'running' && elapsedMs(store.engine(), now) >= store.config().duration * 1000) {
          patchState(store, { now });
          finish();
          return;
        }
        const before = store.engine();
        let engine = applyInput(before, input, now);
        if (engine === before) return;

        if (engine.target.length - engine.typed.length < EXTEND_THRESHOLD) {
          engine = extendTarget(engine, store._text.generateSync(EXTEND_WORDS, store.config().difficulty));
        }
        const seq = (store.lastKeystroke()?.seq ?? 0) + 1;
        const lastKeystroke =
          input.type === 'insert'
            ? {
                key: input.text.at(-1) ?? '',
                correct: engine.typed.at(-1) === engine.target[engine.typed.length - 1],
                seq,
              }
            : { key: 'backspace', correct: true, seq };

        patchState(store, { engine, now, lastKeystroke });
        if (store.status() === 'idle' && engine.startedAt !== null) {
          patchState(store, { status: 'running' });
          startTimer();
        }
      },
      /** Freezes the countdown, e.g. while a confirmation dialog is open. */
      pause(): void {
        if (store.status() !== 'running' || store._pausedAt.value !== null) return;
        stopTimer();
        store._pausedAt.value = store._clock.now();
      },
      resume(): void {
        const pausedAt = store._pausedAt.value;
        if (store.status() !== 'running' || pausedAt === null) return;
        store._pausedAt.value = null;
        const now = store._clock.now();
        patchState(store, { engine: shiftTime(store.engine(), now - pausedAt), now });
        startTimer();
      },
      /** Ends the current test without saving (PRD §8 Aborted). */
      abort(): Promise<void> {
        return restart();
      },
      /** Stops the countdown for good, e.g. when leaving the page. A later `resume()` is a no-op. */
      stop(): void {
        stopTimer();
        store._pausedAt.value = null;
      },
    };
  }),
  withHooks({ onDestroy: (store) => store.stop() }),
);

function renderWords(engine: EngineState): RenderedWord[] {
  const words: RenderedWord[] = [];
  let index = 0;
  for (const word of engine.target.split(' ')) {
    const start = index;
    // Include the trailing space in the word so line breaks happen between words.
    const text = index + word.length < engine.target.length ? `${word} ` : word;
    words.push({
      index: words.length,
      chars: [...text].map((char, offset) => ({
        index: start + offset,
        char,
        state: charStateAt(engine, start + offset),
      })),
    });
    index += text.length;
  }
  return words;
}
