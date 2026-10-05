import { DatePipe } from '@angular/common';
import { afterNextRender, Component, computed, ElementRef, inject, input, viewChild } from '@angular/core';
import { MatAnchor } from '@angular/material/button';
import { MatIcon } from '@angular/material/icon';
import { RouterLink } from '@angular/router';
import { EmptyState } from '../../shared/ui/empty-state';
import { Loading } from '../../shared/ui/loading';
import { ProgressStore } from '../../store/progress.store';
import { ResultSummary } from './result-summary';

@Component({
  selector: 'ts-results-page',
  imports: [DatePipe, EmptyState, Loading, MatAnchor, MatIcon, ResultSummary, RouterLink],
  template: `
    <div class="mx-auto flex max-w-250 flex-col gap-6">
      @if (progress.status() === 'loading') {
        <ts-loading label="Loading result…" />
      } @else if (result(); as result) {
        <div>
          <h1 #heading tabindex="-1" class="text-2xl font-bold outline-none sm:text-3xl">Your result</h1>
          <p class="mt-1 text-fg-secondary">
            {{ result.duration }}-second test · {{ result.completedAt | date: 'medium' }}
            @if (isPersonalBest()) {
              <span class="ml-2 inline-flex items-center gap-1 rounded-full bg-success-50 px-2.5 py-0.5 text-xs font-semibold text-success-700 dark:bg-success-700/25 dark:text-ok">
                <mat-icon class="size-4! text-base!" aria-hidden="true">emoji_events</mat-icon>
                Personal best
              </span>
            }
          </p>
        </div>

        <ts-result-summary [result]="result" />

        <div class="flex flex-wrap gap-3">
          <a mat-flat-button routerLink="/test" [queryParams]="{ d: result.duration }">
            <mat-icon aria-hidden="true">replay</mat-icon>
            Retry {{ result.duration }}s
          </a>
          <a mat-stroked-button routerLink="/">New test</a>
          <a mat-button routerLink="/history">View history</a>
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
})
export class ResultsPage {
  /** Bound from the `:id` route param. */
  readonly id = input.required<string>();

  protected readonly progress = inject(ProgressStore);
  protected readonly result = computed(() => this.progress.byId(this.id()));
  protected readonly isPersonalBest = computed(() => {
    const result = this.result();
    if (!result) return false;
    const others = this.progress.results().filter((r) => r.id !== result.id);
    // A tie with an earlier score isn't a new record.
    return others.length > 0 && others.every((r) => result.wpm > r.wpm);
  });

  private readonly heading = viewChild<ElementRef<HTMLElement>>('heading');

  constructor() {
    // Move focus to the page heading so screen readers start at the result.
    afterNextRender(() => this.heading()?.nativeElement.focus());
  }
}
