import { Component, computed, input } from '@angular/core';
import { Timer } from '../../shared/ui/timer';

/**
 * Live metrics bar (DS §27): countdown and WPM lead. While a test runs, accuracy and
 * errors recede so they inform without competing with the text.
 */
@Component({
  selector: 'ts-typing-metrics',
  imports: [Timer],
  template: `
    <ts-timer [seconds]="seconds()" [warning]="running() && warning()" [critical]="running() && critical()" />
    @if (wpmVisible() || errorsVisible()) {
      <span class="hidden h-8 w-px bg-border sm:block" aria-hidden="true"></span>
      <dl class="m-0 flex flex-wrap items-baseline gap-x-8 gap-y-3">
        @if (wpmVisible()) {
          <div class="flex items-baseline gap-1.5">
            <dt class="order-2 text-sm font-medium text-fg-secondary">WPM</dt>
            <dd class="order-1 m-0 text-4xl font-bold text-accent tabular-nums sm:text-5xl">{{ wpm() }}</dd>
          </div>
        }
        @if (errorsVisible()) {
          <div class="flex items-baseline gap-1.5" [class.text-fg-secondary]="running()">
            <dt class="order-2 text-sm font-medium text-fg-secondary">accuracy</dt>
            <dd class="order-1 m-0 font-semibold tabular-nums" [class]="secondarySize()">{{ accuracy() }}%</dd>
          </div>
          <div class="flex items-baseline gap-1.5" [class.text-fg-secondary]="running()">
            <dt class="order-2 text-sm font-medium text-fg-secondary">{{ errors() === 1 ? 'error' : 'errors' }}</dt>
            <dd
              class="order-1 m-0 font-semibold tabular-nums"
              [class]="secondarySize()"
              [class.text-wrong]="!running() && errors() > 0"
            >
              {{ errors() }}
            </dd>
          </div>
        }
      </dl>
    }
  `,
  host: { class: 'flex flex-wrap items-center gap-x-6 gap-y-4' },
})
export class TypingMetrics {
  readonly wpm = input.required<number>();
  readonly accuracy = input.required<number>();
  readonly errors = input.required<number>();
  readonly seconds = input.required<number>();
  /** Timer tones apply only while running. */
  readonly warning = input(false);
  readonly critical = input(false);
  readonly running = input(false);
  readonly showWpm = input(true);
  readonly showErrors = input(true);

  // The settings only hide stats while a test runs.
  protected readonly wpmVisible = computed(() => this.showWpm() || !this.running());
  protected readonly errorsVisible = computed(() => this.showErrors() || !this.running());

  protected readonly secondarySize = computed(() =>
    this.running() ? 'text-xl sm:text-2xl' : 'text-2xl sm:text-3xl',
  );
}
