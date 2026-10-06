import { Component, computed, input } from '@angular/core';

export type KeyState = 'default' | 'active' | 'correct' | 'error' | 'disabled';

const STATE_CLASSES: Record<KeyState, string> = {
  default: 'border-border bg-surface text-fg-secondary',
  active: 'border-accent bg-accent-tint text-fg ring-2 ring-accent',
  correct: 'border-ok bg-surface text-ok',
  error: 'border-wrong bg-wrong-tint text-wrong',
  disabled: 'border-border bg-surface-raised text-fg-muted opacity-60',
};

@Component({
  selector: 'ts-key',
  template: `
    {{ label() }}
    @if (bump()) {
      <span class="absolute bottom-1 left-1/2 h-0.5 w-2.5 -translate-x-1/2 rounded-full bg-current opacity-60"></span>
    }
  `,
  host: {
    class:
      'relative flex h-9 items-center justify-center rounded-md border text-xs font-medium select-none sm:h-11 sm:text-sm',
    '[class]': 'stateClass()',
    '[style.flex-grow]': 'width()',
    // A key w units wide spans w - 1 inter-key gaps; folding them into the basis makes the
    // remaining space per unit identical in every row (gap set by the parent as --key-gap).
    '[style.flex-basis]': 'basis()',
  },
})
export class Key {
  readonly label = input.required<string>();
  readonly state = input<KeyState>('default');
  /** Relative width; 1 = standard key. */
  readonly width = input(1);
  readonly bump = input(false);

  protected readonly basis = computed(() => `calc(${this.width() - 1} * var(--key-gap, 0px))`);
  protected readonly stateClass = computed(() => STATE_CLASSES[this.state()]);
}
