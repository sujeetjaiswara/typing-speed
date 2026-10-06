import { TitleCasePipe } from '@angular/common';
import { afterNextRender, Component, computed, ElementRef, inject, input, LOCALE_ID, viewChild } from '@angular/core';
import { MatAnchor } from '@angular/material/button';
import { MatIcon } from '@angular/material/icon';
import { Router, RouterLink } from '@angular/router';
import { Clock } from '../../core/clock';
import { isValidResult, MIN_VALID_ACCURACY } from '../../models/test-result';
import { formatDuration, formatRunDate } from '../../shared/format';
import { isEnterOwnedByTarget } from '../../shared/keyboard';
import { accuracyHint, resultTip, speedHint } from '../../shared/result-insights';
import { EmptyState } from '../../shared/ui/empty-state';
import { Loading } from '../../shared/ui/loading';
import { ProgressStore } from '../../store/progress.store';
import { ResultSummary } from './result-summary';

@Component({
  selector: 'ts-results-page',
  imports: [EmptyState, Loading, MatAnchor, MatIcon, ResultSummary, RouterLink, TitleCasePipe],
  template: `
    <div class="flex flex-col gap-6">
      @if (progress.status() === 'loading') {
        <ts-loading label="Loading result…" />
      } @else if (view(); as v) {
        <div>
          <h1 #heading tabindex="-1" class="text-2xl font-bold outline-none sm:text-3xl">Your result</h1>
          <p class="mt-1 flex flex-wrap items-center gap-x-2 gap-y-1 text-fg-secondary">
            <span>{{ v.duration }} · {{ v.result.difficulty | titlecase }} {{ v.result.textType }} · {{ v.date }}</span>
            @if (isPersonalBest()) {
              <span class="inline-flex items-center gap-1 rounded-full bg-success-50 px-2.5 py-0.5 text-xs font-semibold text-success-700 dark:bg-success-700/25 dark:text-ok">
                <mat-icon class="size-4! text-base!" aria-hidden="true">emoji_events</mat-icon>
                Personal best
              </span>
            }
          </p>
        </div>

        @if (!v.valid) {
          <div class="flex gap-3 rounded-lg border border-caution/40 bg-warning-50 p-4 dark:bg-warning-700/15">
            <mat-icon class="shrink-0 text-caution" aria-hidden="true">info</mat-icon>
            <div>
              <h2 class="font-semibold text-fg">This run isn't counted</h2>
              <p class="mt-0.5 text-sm text-fg-secondary">
                Accuracy was under {{ minAccuracy }}%, so it's left out of your averages and best. Type the words shown; accuracy matters more than speed.
              </p>
            </div>
          </div>
        }

        <ts-result-summary [result]="v.result" [speedHint]="v.speedHint" [accuracyHint]="v.accuracyHint" />

        @if (v.tip) {
          <div class="flex gap-3 rounded-lg border border-border bg-surface p-4">
            <mat-icon class="shrink-0 text-accent" aria-hidden="true">lightbulb</mat-icon>
            <p><span class="font-semibold">Next step:</span> {{ v.tip }}</p>
          </div>
        }

        <div class="flex flex-wrap items-center gap-3">
          <a mat-flat-button routerLink="/test" [queryParams]="{ d: v.result.duration }">
            <mat-icon aria-hidden="true">replay</mat-icon>
            Retry {{ v.duration }}
          </a>
          <a mat-stroked-button routerLink="/">New test</a>
          <a mat-button routerLink="/history">View history</a>
          <p class="hidden text-sm text-fg-muted md:block">
            or press <kbd class="rounded border border-border bg-surface-raised px-1.5 py-0.5 font-sans text-xs font-medium text-fg">Enter</kbd> to retry
          </p>
        </div>
      } @else {
        <ts-empty-state
          icon="search_off"
          title="Result not found"
          message="This result may have been cleared from your history."
        >
          <a mat-flat-button routerLink="/test">Take a test</a>
        </ts-empty-state>
      }
    </div>
  `,
  host: {
    '(document:keydown.enter)': 'retryFromKeyboard($event)',
  },
})
export class ResultsPage {
  /** Bound from the `:id` route param. */
  readonly id = input.required<string>();

  protected readonly progress = inject(ProgressStore);
  private readonly router = inject(Router);
  private readonly clock = inject(Clock);
  private readonly locale = inject(LOCALE_ID);
  protected readonly minAccuracy = MIN_VALID_ACCURACY;

  protected readonly result = computed(() => this.progress.byId(this.id()));
  protected readonly isPersonalBest = computed(() => {
    const result = this.result();
    if (!result || !isValidResult(result)) return false;
    const others = this.progress.validResults().filter((r) => r.id !== result.id);
    // A tie with an earlier score isn't a new record.
    return others.length > 0 && others.every((r) => result.wpm > r.wpm);
  });

  protected readonly view = computed(() => {
    const result = this.result();
    if (!result) return null;
    const valid = isValidResult(result);
    // Compare against the other counted runs, so this run doesn't drag its own baseline.
    const others = this.progress.validResults().filter((r) => r.id !== result.id);
    const average = others.length === 0 ? 0 : Math.round(others.reduce((sum, r) => sum + r.wpm, 0) / others.length);
    return {
      result,
      valid,
      date: formatRunDate(result.completedAt, this.clock.epochMs(), this.locale),
      duration: formatDuration(result.duration),
      speedHint: valid ? speedHint(result.wpm, average, others.length > 0) : null,
      accuracyHint: valid ? accuracyHint(result.accuracy) : null,
      tip: valid ? resultTip(result, this.isPersonalBest()) : null,
    };
  });

  private readonly heading = viewChild<ElementRef<HTMLElement>>('heading');

  constructor() {
    // Move focus to the page heading so screen readers start at the result.
    afterNextRender(() => this.heading()?.nativeElement.focus());
  }

  /** Enter retries the same duration, unless a control has focus and owns the key. */
  protected retryFromKeyboard(event: Event): void {
    const result = this.result();
    if (!result || isEnterOwnedByTarget(event)) return;
    event.preventDefault();
    void this.router.navigate(['/test'], { queryParams: { d: result.duration } });
  }
}
