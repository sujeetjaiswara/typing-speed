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
  template: `{{ label() }}`,
  host: {
    class:
      'flex h-9 basis-0 items-center justify-center rounded-md border text-xs font-medium uppercase select-none sm:h-11 sm:text-sm',
    '[class]': 'stateClass()',
    '[style.flex-grow]': 'width()',
  },
})
export class Key {
  readonly label = input.required<string>();
  readonly state = input<KeyState>('default');
  /** Relative width; 1 = standard key. */
  readonly width = input(1);

  protected readonly stateClass = computed(() => STATE_CLASSES[this.state()]);
}
