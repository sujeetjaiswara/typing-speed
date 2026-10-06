import { Component, input } from '@angular/core';

export type StatTone = 'neutral' | 'positive' | 'negative';

/** Compact metric display: label above a large value with an optional unit. */
@Component({
  selector: 'ts-stat-card',
  template: `
    <span class="block text-xs font-medium tracking-wide text-fg-muted uppercase">{{ label() }}</span>
    <span class="mt-1 flex items-baseline gap-1">
      <span
        class="font-bold tabular-nums"
        [class]="emphasis() ? 'text-4xl text-accent sm:text-5xl' : 'text-2xl text-fg sm:text-3xl'"
        >{{ value() }}</span
      >
      @if (unit()) {
        <span class="text-sm font-medium text-fg-secondary">{{ unit() }}</span>
      }
    </span>
    @if (hint()) {
      <span
        class="mt-1 block text-xs font-medium"
        [class.text-fg-muted]="hintTone() === 'neutral'"
        [class.text-ok]="hintTone() === 'positive'"
        [class.text-wrong]="hintTone() === 'negative'"
        >{{ hint() }}</span
      >
    }
  `,
  host: {
    class: 'block rounded-lg border border-border bg-surface p-4',
  },
})
export class StatCard {
  readonly label = input.required<string>();
  readonly value = input.required<string | number>();
  readonly unit = input<string>();
  readonly hint = input<string>();
  readonly emphasis = input(false);
  /** Colors the hint. The hint text itself must carry the meaning; color only reinforces it. */
  readonly hintTone = input<StatTone>('neutral');
}
