import { Component, input } from '@angular/core';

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
      <span class="mt-1 block text-xs text-fg-muted">{{ hint() }}</span>
    }
  `,
  host: {
    class: 'block rounded-lg border border-border bg-surface p-4 shadow-1',
  },
})
export class StatCard {
  readonly label = input.required<string>();
  readonly value = input.required<string | number>();
  readonly unit = input<string>();
  readonly hint = input<string>();
  readonly emphasis = input(false);
}
