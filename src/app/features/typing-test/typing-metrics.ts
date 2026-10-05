import { Component, input } from '@angular/core';
import { Timer } from '../../shared/ui/timer';

/** Live metrics bar: WPM most prominent, then accuracy, errors and the countdown (DS §27). */
@Component({
  selector: 'ts-typing-metrics',
  imports: [Timer],
  template: `
    <dl class="flex flex-wrap items-baseline gap-x-8 gap-y-3">
      <div class="flex items-baseline gap-1.5">
        <dt class="order-2 text-sm font-medium text-fg-secondary">WPM</dt>
        <dd class="order-1 m-0 text-4xl font-bold text-accent tabular-nums sm:text-5xl">{{ wpm() }}</dd>
      </div>
      <div class="flex items-baseline gap-1.5">
        <dt class="order-2 text-sm font-medium text-fg-secondary">accuracy</dt>
        <dd class="order-1 m-0 text-2xl font-semibold tabular-nums sm:text-3xl">{{ accuracy() }}%</dd>
      </div>
      <div class="flex items-baseline gap-1.5">
        <dt class="order-2 text-sm font-medium text-fg-secondary">{{ errors() === 1 ? 'error' : 'errors' }}</dt>
        <dd class="order-1 m-0 text-2xl font-semibold tabular-nums sm:text-3xl" [class.text-wrong]="errors() > 0">
          {{ errors() }}
        </dd>
      </div>
    </dl>
    <ts-timer class="ml-auto" [seconds]="seconds()" [warning]="warning()" [critical]="critical()" />
  `,
  host: { class: 'flex flex-wrap items-center gap-4' },
})
export class TypingMetrics {
  readonly wpm = input.required<number>();
  readonly accuracy = input.required<number>();
  readonly errors = input.required<number>();
  readonly seconds = input.required<number>();
  readonly warning = input(false);
  readonly critical = input(false);
}
