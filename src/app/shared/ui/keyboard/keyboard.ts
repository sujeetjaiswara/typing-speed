import { Component, computed, input } from '@angular/core';
import { Key, KeyState } from './key';

interface KeyDef {
  /** Lowercase character this key produces, or a name for non-character keys. */
  readonly id: string;
  readonly label: string;
  readonly width?: number;
  /** Tactile marker on the index-finger home keys (F, J). */
  readonly bump?: boolean;
}

const char = (c: string): KeyDef => ({ id: c, label: c, bump: c === 'f' || c === 'j' });

// Each row sums to 14.6 units. Keys absorb the gaps they span (see Key), so rows with
// different key counts still come out the same width and stagger like a real board.
const ROWS: readonly (readonly KeyDef[])[] = [
  [...[...'`1234567890-='].map(char), { id: 'backspace', label: '⌫', width: 1.6 }],
  [{ id: 'tab', label: 'tab', width: 1.6 }, ...[...'qwertyuiop[]\\'].map(char)],
  [{ id: 'caps', label: 'caps', width: 1.8 }, ...[...`asdfghjkl;'`].map(char), { id: 'enter', label: 'enter', width: 1.8 }],
  [{ id: 'shift', label: 'shift', width: 2.3 }, ...[...'zxcvbnm,./'].map(char), { id: 'shift-r', label: 'shift', width: 2.3 }],
  [{ id: ' ', label: 'space', width: 6 }],
];

const SHIFTED: Record<string, string> = {
  '~': '`', '!': '1', '@': '2', '#': '3', $: '4', '%': '5', '^': '6', '&': '7', '*': '8',
  '(': '9', ')': '0', _: '-', '+': '=', '{': '[', '}': ']', '|': '\\', ':': ';', '"': "'",
  '<': ',', '>': '.', '?': '/',
};

function keyIdFor(c: string): string {
  return SHIFTED[c] ?? c.toLowerCase();
}

function needsShift(c: string): boolean {
  return c in SHIFTED || (c !== c.toLowerCase());
}

/**
 * Decorative on-screen QWERTY keyboard. Highlights the next key to press and the result
 * of the last keystroke. Hidden from assistive tech: the typing text is the source of truth.
 */
@Component({
  selector: 'ts-keyboard',
  imports: [Key],
  template: `
    @for (row of rows; track $index) {
      <div class="flex gap-(--key-gap)">
        @for (key of row; track key.id) {
          <ts-key [label]="key.label" [width]="key.width ?? 1" [bump]="key.bump ?? false" [state]="stateFor(key.id)" />
        }
      </div>
    }
  `,
  host: {
    'aria-hidden': 'true',
    class: 'flex w-full max-w-3xl flex-col gap-(--key-gap) rounded-xl border border-border bg-surface-raised p-2 [--key-gap:--spacing(1)] sm:p-3 sm:[--key-gap:--spacing(1.5)]',
  },
})
export class Keyboard {
  /** Next character the typist should press. */
  readonly nextChar = input<string | null>(null);
  readonly lastKey = input<string | null>(null);
  readonly lastKeyCorrect = input(true);

  protected readonly rows = ROWS;

  private readonly activeIds = computed(() => {
    const next = this.nextChar();
    if (next === null) return new Set<string>();
    const ids = new Set([keyIdFor(next)]);
    if (needsShift(next)) ids.add('shift').add('shift-r');
    return ids;
  });

  private readonly lastId = computed(() => {
    const last = this.lastKey();
    return last === null ? null : keyIdFor(last);
  });

  protected stateFor(id: string): KeyState {
    if (this.activeIds().has(id)) return 'active';
    if (id === this.lastId()) return this.lastKeyCorrect() ? 'correct' : 'error';
    return 'default';
  }
}
