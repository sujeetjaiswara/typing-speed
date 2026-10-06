import { DatePipe, DecimalPipe } from '@angular/common';
import { Component, input } from '@angular/core';
import { MatIcon } from '@angular/material/icon';
import { RouterLink } from '@angular/router';
import { TestResult } from '../../models/test-result';

/** Short list of the latest results, each linking to its full results page. */
@Component({
  selector: 'ts-recent-tests',
  imports: [DatePipe, DecimalPipe, MatIcon, RouterLink],
  template: `
    <h3 class="text-sm font-semibold text-fg">Recent tests</h3>
    <ol class="mt-2 divide-y divide-border">
      @for (result of results(); track result.id) {
        <li>
          <a
            [routerLink]="['/results', result.id]"
            class="-mx-2 flex items-center gap-3 rounded-md px-2 py-2.5 transition-colors hover:bg-surface-raised focus-visible:outline-2 focus-visible:outline-accent"
          >
            <span class="min-w-0 flex-1">
              <span class="block text-sm font-medium text-fg">{{ result.completedAt | date: 'MMM d, h:mm a' }}</span>
              <span class="block text-xs text-fg-muted">
                {{ result.duration }}s · {{ result.accuracy | number: '1.0-1' }}% accuracy
              </span>
            </span>
            <span class="font-semibold text-fg tabular-nums">
              {{ result.wpm }} <span class="text-xs font-medium text-fg-secondary">WPM</span>
            </span>
            <mat-icon class="text-fg-muted" aria-hidden="true">chevron_right</mat-icon>
          </a>
        </li>
      }
    </ol>
  `,
  host: {
    class: 'block rounded-lg border border-border bg-surface p-4',
  },
})
export class RecentTests {
  readonly results = input.required<readonly TestResult[]>();
}
