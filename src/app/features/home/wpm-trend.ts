import { Component, computed, input } from '@angular/core';
import { TestResult } from '../../models/test-result';

const MAX_POINTS = 10;

/**
 * Line chart of WPM over recent tests, oldest to newest, with the average as a reference line.
 * The plot is decorative for assistive tech; a text summary stands in for it, and the
 * recent-tests list beside it is the table view.
 */
@Component({
  selector: 'ts-wpm-trend',
  template: `
    <div class="flex items-baseline justify-between gap-2">
      <h3 class="text-sm font-semibold text-fg">Speed trend</h3>
      <span class="text-xs text-fg-muted">Last {{ points().length }} tests</span>
    </div>

    @if (points().length < 2) {
      <p class="mt-4 flex flex-1 items-center justify-center text-center text-sm text-fg-secondary">
        Take another test to see your trend.
      </p>
    } @else {
      <p class="sr-only">{{ summary() }}</p>
      <div class="mt-4 flex min-h-44 flex-1 gap-2" aria-hidden="true">
        <div class="relative w-12 shrink-0 text-right text-xs text-fg-muted tabular-nums">
          <span class="absolute top-0 right-0 -translate-y-1/2">{{ yMax() }}</span>
          <span class="absolute right-0 translate-y-1/2" [style.bottom.%]="averageY()">avg {{ average() }}</span>
          <span class="absolute right-0 bottom-0 translate-y-1/2">0</span>
        </div>

        <div class="relative flex-1 border-b border-border">
          <div class="absolute inset-x-0 top-0 border-t border-border/60"></div>

          <div class="absolute inset-y-0 right-3 left-3">
            <svg class="absolute inset-0 size-full overflow-visible" viewBox="0 0 100 100" preserveAspectRatio="none">
              <line
                x1="0"
                x2="100"
                [attr.y1]="100 - averageY()"
                [attr.y2]="100 - averageY()"
                stroke="var(--ts-text-muted)"
                stroke-width="1"
                stroke-dasharray="4 4"
                vector-effect="non-scaling-stroke"
              />
              <polyline
                [attr.points]="linePoints()"
                fill="none"
                stroke="var(--ts-accent)"
                stroke-width="2"
                stroke-linejoin="round"
                stroke-linecap="round"
                vector-effect="non-scaling-stroke"
              />
            </svg>

            @for (point of points(); track point.id) {
              <div class="group absolute size-6 -translate-x-1/2 translate-y-1/2" [style.left.%]="point.x" [style.bottom.%]="point.y">
                <span
                  class="absolute inset-0 m-auto size-2.5 rounded-full bg-accent ring-2 ring-surface transition-transform group-hover:scale-125"
                ></span>
                <span
                  class="pointer-events-none absolute bottom-full left-1/2 z-10 mb-1 hidden -translate-x-1/2 rounded-md bg-fg px-2 py-1 text-xs whitespace-nowrap text-surface group-hover:block"
                >
                  <span class="font-semibold tabular-nums">{{ point.wpm }} WPM</span> · {{ point.accuracy }}%
                </span>
              </div>
            }
          </div>
        </div>
      </div>
      <div class="mt-1 flex justify-between ps-14 text-xs text-fg-muted" aria-hidden="true">
        <span>Oldest</span>
        <span>Latest</span>
      </div>
    }
  `,
  host: {
    class: 'flex flex-col rounded-lg border border-border bg-surface p-4',
  },
})
export class WpmTrend {
  /** Newest first, as stored. */
  readonly results = input.required<readonly TestResult[]>();

  private readonly recent = computed(() => this.results().slice(0, MAX_POINTS).reverse());

  protected readonly yMax = computed(() => {
    const max = Math.max(...this.recent().map((r) => r.wpm), 10);
    return Math.ceil((max * 1.15) / 10) * 10;
  });

  protected readonly average = computed(() => {
    const list = this.recent();
    return Math.round(list.reduce((sum, r) => sum + r.wpm, 0) / Math.max(list.length, 1));
  });

  protected readonly averageY = computed(() => (this.average() / this.yMax()) * 100);

  protected readonly points = computed(() => {
    const list = this.recent();
    const last = Math.max(list.length - 1, 1);
    return list.map((r, i) => ({
      id: r.id,
      wpm: r.wpm,
      accuracy: Math.round(r.accuracy),
      x: (i / last) * 100,
      y: (r.wpm / this.yMax()) * 100,
    }));
  });

  protected readonly linePoints = computed(() =>
    this.points()
      .map((p) => `${p.x},${100 - p.y}`)
      .join(' '),
  );

  protected readonly summary = computed(() => {
    const list = this.recent();
    const first = list[0]?.wpm ?? 0;
    const latest = list.at(-1)?.wpm ?? 0;
    return `Speed over your last ${list.length} tests went from ${first} to ${latest} WPM, averaging ${this.average()} WPM.`;
  });
}
