import { CharState } from '../../models/typing';
import { calculateAccuracy, calculateConsistency, calculateWpm } from './metrics';

/**
 * Pure typing engine. No Angular, no clocks: callers pass `now` (ms) in,
 * so every transition is deterministic and testable.
 */
export interface EngineState {
  readonly target: string;
  readonly typed: string;
  /** Characters entered, excluding deletions. Errors stay counted after correction. */
  readonly keystrokes: number;
  readonly correctKeystrokes: number;
  readonly backspaces: number;
  readonly startedAt: number | null;
  /** Per-second net WPM samples, used for peak and consistency. */
  readonly samples: readonly number[];
  readonly lastSample: { readonly at: number; readonly correct: number } | null;
}

export type TypingInput =
  | { readonly type: 'insert'; readonly text: string }
  | { readonly type: 'deleteChar' }
  | { readonly type: 'deleteWord' };

export interface EngineMetrics {
  readonly wpm: number;
  readonly rawWpm: number;
  readonly accuracy: number;
  readonly errors: number;
  readonly correctChars: number;
}

export interface EngineSummary extends EngineMetrics {
  readonly peakWpm: number;
  readonly consistency: number;
  readonly backspaces: number;
}

const SAMPLE_INTERVAL_MS = 1000;

export function createEngine(target: string): EngineState {
  return {
    target,
    typed: '',
    keystrokes: 0,
    correctKeystrokes: 0,
    backspaces: 0,
    startedAt: null,
    samples: [],
    lastSample: null,
  };
}

/** Appends more words to the target, e.g. when the typist nears the end. */
export function extendTarget(state: EngineState, more: string): EngineState {
  return { ...state, target: `${state.target} ${more}` };
}

/** Moves the clock reference forward, e.g. to exclude time spent paused. */
export function shiftTime(state: EngineState, deltaMs: number): EngineState {
  if (state.startedAt === null) return state;
  return {
    ...state,
    startedAt: state.startedAt + deltaMs,
    lastSample: state.lastSample && { ...state.lastSample, at: state.lastSample.at + deltaMs },
  };
}

export function applyInput(state: EngineState, input: TypingInput, now: number): EngineState {
  switch (input.type) {
    case 'insert':
      return [...input.text].reduce((s, ch) => insertChar(s, ch, now), state);
    case 'deleteChar':
      return deleteBack(state, state.typed.length - 1);
    case 'deleteWord':
      return deleteBack(state, previousWordStart(state.typed));
  }
}

function insertChar(state: EngineState, ch: string, now: number): EngineState {
  if (state.typed.length >= state.target.length) return state;
  const char = /\s/.test(ch) ? ' ' : ch;
  const isCorrect = state.target[state.typed.length] === char;
  const startedAt = state.startedAt ?? now;
  return {
    ...state,
    typed: state.typed + char,
    keystrokes: state.keystrokes + 1,
    correctKeystrokes: state.correctKeystrokes + (isCorrect ? 1 : 0),
    startedAt,
    lastSample: state.lastSample ?? { at: startedAt, correct: 0 },
  };
}

function deleteBack(state: EngineState, toIndex: number): EngineState {
  if (state.typed.length === 0) return state;
  return {
    ...state,
    typed: state.typed.slice(0, Math.max(0, toIndex)),
    backspaces: state.backspaces + 1,
  };
}

function previousWordStart(typed: string): number {
  return typed.trimEnd().lastIndexOf(' ') + 1;
}

/** Number of typed characters that match the target. */
export function countCorrectChars(state: EngineState): number {
  let correct = 0;
  for (let i = 0; i < state.typed.length; i++) {
    if (state.typed[i] === state.target[i]) correct++;
  }
  return correct;
}

export function charStateAt(state: EngineState, index: number): CharState {
  if (index === state.typed.length) return 'current';
  if (index > state.typed.length) return 'untyped';
  return state.typed[index] === state.target[index] ? 'correct' : 'incorrect';
}

export function elapsedMs(state: EngineState, now: number): number {
  return state.startedAt === null ? 0 : Math.max(0, now - state.startedAt);
}

export function getMetrics(state: EngineState, elapsed: number): EngineMetrics {
  const correctChars = countCorrectChars(state);
  return {
    wpm: calculateWpm(correctChars, elapsed),
    rawWpm: calculateWpm(state.typed.length, elapsed),
    accuracy: calculateAccuracy(state.correctKeystrokes, state.keystrokes),
    errors: state.keystrokes - state.correctKeystrokes,
    correctChars,
  };
}

/** Records one net-WPM sample once at least a second has passed since the last one. */
export function recordSample(state: EngineState, now: number): EngineState {
  const last = state.lastSample;
  if (!last || now - last.at < SAMPLE_INTERVAL_MS) return state;
  const correct = countCorrectChars(state);
  const sample = calculateWpm(Math.max(0, correct - last.correct), now - last.at);
  return {
    ...state,
    samples: [...state.samples, sample],
    lastSample: { at: now, correct },
  };
}

export function summarize(state: EngineState, elapsed: number): EngineSummary {
  const metrics = getMetrics(state, elapsed);
  const peak = state.samples.reduce((max, s) => Math.max(max, s), 0);
  return {
    ...metrics,
    peakWpm: Math.max(peak, metrics.wpm),
    consistency: calculateConsistency(state.samples),
    backspaces: state.backspaces,
  };
}
