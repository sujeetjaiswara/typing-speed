import { DecimalPipe, TitleCasePipe } from '@angular/common';
import { Component, computed, ElementRef, inject, linkedSignal, LOCALE_ID, signal, viewChild } from '@angular/core';
import { MatAnchor, MatButton, MatIconButton } from '@angular/material/button';
import { MatButtonToggle, MatButtonToggleGroup } from '@angular/material/button-toggle';
import { MatDialog } from '@angular/material/dialog';
import { MatIcon } from '@angular/material/icon';
import { MatPaginator, PageEvent } from '@angular/material/paginator';
import { MatSnackBar } from '@angular/material/snack-bar';
import { MatSort, MatSortHeader, Sort } from '@angular/material/sort';
import { MatTableModule } from '@angular/material/table';
import { Router, RouterLink } from '@angular/router';
import { Clock } from '../../core/clock';
import { TEST_DURATIONS, TestDuration } from '../../models/test-config';
import { isValidResult, MIN_VALID_ACCURACY, TestResult } from '../../models/test-result';
import { EmptyState } from '../../shared/ui/empty-state';
import { ErrorState } from '../../shared/ui/error-state';
import { Loading } from '../../shared/ui/loading';
import { StatCard } from '../../shared/ui/stat-card';
import { ProgressStore } from '../../store/progress.store';
import { ClearHistoryDialog } from '../../shared/ui/clear-history-dialog';
import { accuracyTone, errorsPerMinute, formatDuration, formatRunDate } from '../../shared/format';

type DurationFilter = TestDuration | 'all';

const RECENT_COUNT = 10;

/** One table row: the stored result plus everything the template displays. */
interface HistoryRow {
  readonly result: TestResult;
  readonly date: string;
  readonly duration: string;
  readonly errorsPerMinute: number;
  readonly tone: ReturnType<typeof accuracyTone>;
  readonly valid: boolean;
  readonly personalBest: boolean;
}

@Component({
  selector: 'ts-history-page',
  imports: [
    DecimalPipe,
    EmptyState,
    ErrorState,
    Loading,
    MatAnchor,
    MatButton,
    MatButtonToggle,
    MatButtonToggleGroup,
    MatIcon,
    MatIconButton,
    MatPaginator,
    MatSort,
    MatSortHeader,
    MatTableModule,
    RouterLink,
    StatCard,
    TitleCasePipe,
  ],
  template: `
    <div class="flex flex-col gap-6">
      <h1 class="text-2xl font-bold sm:text-3xl">History</h1>

      @switch (progress.status()) {
        @case ('loading') {
          <ts-loading label="Loading history…" />
        }
        @case ('error') {
          <ts-error-state message="Your saved history couldn't be read." (retry)="progress.load()" />
        }
        @default {
          @if (progress.results().length === 0) {
            <ts-empty-state icon="history" title="No history yet" message="Results from your completed tests are saved on this device.">
              <a mat-flat-button routerLink="/test">Take a test</a>
            </ts-empty-state>
          } @else {
            <div class="grid grid-cols-2 gap-4 lg:grid-cols-4">
              <ts-stat-card label="Best speed" [value]="progress.bestWpm()" unit="WPM" [emphasis]="true" />
              <ts-stat-card
                label="Average speed"
                [value]="(progress.averageWpm() | number: '1.0-0') ?? 0"
                unit="WPM"
                [hint]="recentAverageHint()"
              />
              <ts-stat-card
                label="Average accuracy"
                [value]="((progress.averageAccuracy() | number: '1.0-1') ?? 0) + '%'"
              />
              <ts-stat-card label="Tests taken" [value]="progress.results().length" [hint]="excludedHint()" />
            </div>

            <section aria-labelledby="runs-title" class="flex flex-col gap-3">
              <div class="flex flex-wrap items-center justify-between gap-3">
                <h2 id="runs-title" #runsTitle tabindex="-1" class="text-lg font-semibold outline-none">All tests</h2>
                <mat-button-toggle-group
                  hideSingleSelectionIndicator
                  aria-label="Filter by duration"
                  [value]="durationFilter()"
                  (change)="durationFilter.set($event.value)"
                >
                  <mat-button-toggle value="all">All</mat-button-toggle>
                  @for (d of durations; track d) {
                    <mat-button-toggle [value]="d" [aria-label]="d + ' seconds'">
                      <span class="tabular-nums">{{ format(d) }}</span>
                    </mat-button-toggle>
                  }
                </mat-button-toggle-group>
              </div>

              <div class="overflow-hidden rounded-xl border border-border bg-surface">
                <div class="overflow-x-auto">
                  <table
                    mat-table
                    matSort
                    matSortDisableClear
                    [matSortActive]="sort().active"
                    [matSortDirection]="sort().direction"
                    (matSortChange)="sort.set($event)"
                    [dataSource]="pageRows()"
                    [trackBy]="trackRow"
                    class="min-w-160"
                  >
                    <caption class="sr-only">{{ caption() }}</caption>

                    <ng-container matColumnDef="date">
                      <th mat-header-cell *matHeaderCellDef mat-sort-header sortActionDescription="Sort by date" class="uppercase">Date</th>
                      <td mat-cell *matCellDef="let row" class="py-2!">
                        <a class="font-medium text-fg underline-offset-2 hover:underline" [routerLink]="['/results', row.result.id]">
                          {{ row.date }}
                        </a>
                        <span class="mt-0.5 flex items-center gap-1.5 text-xs text-fg-muted">
                          {{ row.result.difficulty | titlecase }} {{ row.result.textType }}
                          @if (!row.valid) {
                            <span aria-hidden="true">·</span>
                            <span class="font-medium text-caution">Not counted (under {{ minAccuracy }}% accuracy)</span>
                          }
                        </span>
                      </td>
                    </ng-container>

                    <ng-container matColumnDef="duration">
                      <th mat-header-cell *matHeaderCellDef mat-sort-header arrowPosition="before" sortActionDescription="Sort by duration" class="text-end! uppercase">
                        Duration
                      </th>
                      <td mat-cell *matCellDef="let row" class="text-end! tabular-nums">{{ row.duration }}</td>
                    </ng-container>

                    <ng-container matColumnDef="wpm">
                      <th mat-header-cell *matHeaderCellDef mat-sort-header start="desc" arrowPosition="before" sortActionDescription="Sort by speed" class="text-end! uppercase">
                        WPM
                      </th>
                      <td mat-cell *matCellDef="let row" class="text-end! tabular-nums">
                        @if (row.personalBest) {
                          <span class="me-2 rounded bg-accent px-1.5 py-0.5 text-xs font-semibold text-surface" aria-hidden="true">PB</span>
                          <span class="sr-only">Personal best:</span>
                        }
                        <span class="font-semibold" [class.text-fg-muted]="!row.valid">{{ row.result.wpm }}</span>
                      </td>
                    </ng-container>

                    <ng-container matColumnDef="accuracy">
                      <th mat-header-cell *matHeaderCellDef mat-sort-header start="desc" arrowPosition="before" sortActionDescription="Sort by accuracy" class="text-end! uppercase">
                        Accuracy
                      </th>
                      <td mat-cell *matCellDef="let row" class="text-end! tabular-nums">
                        <span class="inline-flex items-center gap-2" [class.text-fg-muted]="!row.valid">
                          <span
                            class="size-2 rounded-full"
                            [class.bg-ok]="row.tone === 'ok'"
                            [class.bg-caution]="row.tone === 'fair'"
                            [class.bg-wrong]="row.tone === 'poor'"
                            aria-hidden="true"
                          ></span>
                          {{ row.result.accuracy | number: '1.0-1' }}%
                        </span>
                      </td>
                    </ng-container>

                    <ng-container matColumnDef="errors">
                      <th mat-header-cell *matHeaderCellDef class="text-end! uppercase">
                        <abbr title="Errors per minute" class="no-underline">Errors/min</abbr>
                      </th>
                      <td mat-cell *matCellDef="let row" class="text-end! tabular-nums" [class.text-fg-muted]="!row.valid">
                        {{ row.errorsPerMinute | number: '1.0-0' }}
                      </td>
                    </ng-container>

                    <ng-container matColumnDef="actions">
                      <th mat-header-cell *matHeaderCellDef class="w-14"><span class="sr-only">Actions</span></th>
                      <td mat-cell *matCellDef="let row" class="w-14 pe-2!">
                        <button
                          mat-icon-button
                          type="button"
                          class="text-fg-muted!"
                          [attr.aria-label]="'Delete test from ' + row.date"
                          (click)="remove(row.result)"
                        >
                          <mat-icon aria-hidden="true">delete</mat-icon>
                        </button>
                      </td>
                    </ng-container>

                    <tr mat-header-row *matHeaderRowDef="columns"></tr>
                    <!-- The date link is the keyboard/screen-reader path; the row click is a larger pointer target. -->
                    <tr
                      mat-row
                      *matRowDef="let row; columns: columns"
                      class="cursor-pointer transition-colors hover:bg-surface-raised"
                      (click)="openFromRow(row, $event)"
                    ></tr>
                    <tr class="mat-mdc-row" *matNoDataRow>
                      <td class="mat-mdc-cell px-4 py-8 text-center text-fg-muted" [attr.colspan]="columns.length">
                        No {{ format(durationFilter()) }} tests yet.
                      </td>
                    </tr>
                  </table>
                </div>

                @if (filteredRows().length > pageSizeOptions[0]) {
                  <mat-paginator
                    class="border-t border-border"
                    aria-label="Choose page of tests"
                    [length]="filteredRows().length"
                    [pageIndex]="page().index"
                    [pageSize]="pageSize()"
                    [pageSizeOptions]="pageSizeOptions"
                    (page)="onPage($event)"
                  />
                }
              </div>
            </section>

            <div class="flex justify-end">
              <button mat-button type="button" class="ts-danger" (click)="confirmClear()">
                <mat-icon aria-hidden="true">delete_sweep</mat-icon>
                Clear all history
              </button>
            </div>
          }
        }
      }
    </div>
  `,
})
export class HistoryPage {
  protected readonly progress = inject(ProgressStore);
  private readonly dialog = inject(MatDialog);
  private readonly snackBar = inject(MatSnackBar);
  private readonly router = inject(Router);
  private readonly clock = inject(Clock);
  private readonly locale = inject(LOCALE_ID);
  private readonly runsTitle = viewChild<ElementRef<HTMLElement>>('runsTitle');

  protected readonly columns = ['date', 'duration', 'wpm', 'accuracy', 'errors', 'actions'];
  protected readonly durations = TEST_DURATIONS;
  protected readonly minAccuracy = MIN_VALID_ACCURACY;
  protected readonly pageSizeOptions = [10, 25, 50];

  protected readonly durationFilter = signal<DurationFilter>('all');
  protected readonly sort = signal<Sort>({ active: 'date', direction: 'desc' });
  protected readonly pageSize = signal(this.pageSizeOptions[0]);
  /** Back to the first page whenever the filter or sort changes. */
  private readonly pageIndex = linkedSignal({
    source: () => [this.durationFilter(), this.sort(), this.pageSize()],
    computation: () => 0,
  });

  private readonly rows = computed<readonly HistoryRow[]>(() => {
    const nowMs = this.clock.epochMs();
    const personalBestId = this.progress.personalBestId();
    return this.progress.results().map((result) => ({
      result,
      date: formatRunDate(result.completedAt, nowMs, this.locale),
      duration: formatDuration(result.duration),
      errorsPerMinute: errorsPerMinute(result.incorrectCharacters, result.duration),
      tone: accuracyTone(result.accuracy),
      valid: isValidResult(result),
      personalBest: result.id === personalBestId,
    }));
  });

  protected readonly filteredRows = computed(() => {
    const filter = this.durationFilter();
    const rows = filter === 'all' ? this.rows() : this.rows().filter((r) => r.result.duration === filter);
    const { active, direction } = this.sort();
    const sign = direction === 'asc' ? 1 : -1;
    const key = sortKeys[active] ?? sortKeys['date'];
    return [...rows].sort((a, b) => sign * compare(key(a.result), key(b.result)));
  });

  /** Clamped so deleting the last row on the last page doesn't strand the user on an empty page. */
  protected readonly page = computed(() => {
    const lastIndex = Math.max(0, Math.ceil(this.filteredRows().length / this.pageSize()) - 1);
    return { index: Math.min(this.pageIndex(), lastIndex) };
  });

  protected readonly pageRows = computed(() => {
    const start = this.page().index * this.pageSize();
    return this.filteredRows().slice(start, start + this.pageSize());
  });

  protected readonly caption = computed(() => {
    const filter = this.durationFilter();
    const scope = filter === 'all' ? 'Completed tests' : `Completed ${formatDuration(filter)} tests`;
    return `${scope}, sorted by ${this.sort().active} ${this.sort().direction === 'asc' ? 'ascending' : 'descending'}`;
  });

  protected readonly recentAverageHint = computed(() => {
    const valid = this.progress.validResults();
    if (valid.length <= RECENT_COUNT) return undefined;
    const recent = valid.slice(0, RECENT_COUNT);
    return `Last ${RECENT_COUNT}: ${Math.round(recent.reduce((sum, r) => sum + r.wpm, 0) / recent.length)} WPM`;
  });

  protected readonly excludedHint = computed(() => {
    const excluded = this.progress.results().length - this.progress.validResults().length;
    return excluded > 0 ? `${excluded} not counted in stats` : undefined;
  });

  protected readonly trackRow = (_: number, row: HistoryRow) => row.result.id;

  protected format(filter: DurationFilter): string {
    return filter === 'all' ? '' : formatDuration(filter);
  }

  protected onPage(event: PageEvent): void {
    this.pageSize.set(event.pageSize);
    this.pageIndex.set(event.pageIndex);
  }

  protected openFromRow(row: HistoryRow, event: MouseEvent): void {
    // Links and buttons inside the row handle their own clicks.
    if (event.target instanceof Element && event.target.closest('a, button')) return;
    void this.router.navigate(['/results', row.result.id]);
  }

  protected remove(result: TestResult): void {
    this.progress.remove(result.id);
    // The focused delete button is gone; keep focus inside the list.
    this.runsTitle()?.nativeElement.focus();
    this.snackBar
      .open('Test deleted', 'Undo', { duration: 6000 })
      .onAction()
      .subscribe(() => this.progress.restore(result));
  }

  protected confirmClear(): void {
    this.dialog
      .open<ClearHistoryDialog, void, boolean>(ClearHistoryDialog)
      .afterClosed()
      .subscribe((clear) => {
        if (clear) this.progress.clear();
      });
  }
}

const sortKeys: Record<string, (r: TestResult) => string | number> = {
  date: (r) => r.completedAt,
  duration: (r) => r.duration,
  wpm: (r) => r.wpm,
  accuracy: (r) => r.accuracy,
};

function compare(a: string | number, b: string | number): number {
  return a < b ? -1 : a > b ? 1 : 0;
}
