export type TestStatus = 'idle' | 'running' | 'completed';

export type CharState = 'untyped' | 'current' | 'correct' | 'incorrect';

export interface RenderedChar {
  readonly index: number;
  readonly char: string;
  readonly state: CharState;
}

export interface RenderedWord {
  readonly index: number;
  readonly chars: readonly RenderedChar[];
}

export type LoadStatus = 'loading' | 'ready' | 'error';
