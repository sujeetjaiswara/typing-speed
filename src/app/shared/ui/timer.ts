import { Component, computed, input } from '@angular/core';

/** Countdown display. Warning/critical states use color and weight only — no flashing (DS §28). */
@Component({
  selector: 'ts-timer',
  template: `
    <span class="sr-only">Time remaining</span>
    <span class="text-3xl font-bold tabular-nums sm:text-4xl" [class]="tone()">{{ display() }}</span>
    <span class="text-sm font-medium text-fg-secondary" aria-hidden="true">s</span>
    <span class="sr-only">seconds</span>
  `,
  host: { class: 'inline-flex items-baseline gap-1' },
})
export class Timer {
  readonly seconds = input.required<number>();
  readonly warning = input(false);
  readonly critical = input(false);

  protected readonly display = computed(() => String(Math.max(0, this.seconds())).padStart(2, '0'));
  protected readonly tone = computed(() =>
    this.critical() ? 'text-wrong' : this.warning() ? 'text-caution' : 'text-fg',
  );
}
