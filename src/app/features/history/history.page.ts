import { DatePipe, DecimalPipe } from '@angular/common';
import { Component, inject } from '@angular/core';
import { MatAnchor, MatButton } from '@angular/material/button';
import { MatDialog } from '@angular/material/dialog';
import { MatIcon } from '@angular/material/icon';
import { MatTableModule } from '@angular/material/table';
import { RouterLink } from '@angular/router';
import { EmptyState } from '../../shared/ui/empty-state';
import { ErrorState } from '../../shared/ui/error-state';
import { Loading } from '../../shared/ui/loading';
import { StatCard } from '../../shared/ui/stat-card';
import { ProgressStore } from '../../store/progress.store';
import { ClearHistoryDialog } from './clear-history-dialog';

@Component({
  selector: 'ts-history-page',
  imports: [DatePipe, DecimalPipe, EmptyState, ErrorState, Loading, MatAnchor, MatButton, MatIcon, MatTableModule, RouterLink, StatCard],
  template: `
    <div class="mx-auto flex max-w-300 flex-col gap-6">
      <div class="flex flex-wrap items-center justify-between gap-4">
        <h1 class="text-2xl font-bold sm:text-3xl">History</h1>
        @if (progress.results().length > 0) {
          <button mat-button type="button" (click)="confirmClear()">
            <mat-icon aria-hidden="true">delete</mat-icon>
            Clear history
          </button>
        }
      </div>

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
            <div class="grid grid-cols-1 gap-4 sm:grid-cols-3">
              <ts-stat-card label="Best speed" [value]="progress.bestWpm()" unit="WPM" [emphasis]="true" />
              <ts-stat-card label="Average speed" [value]="(progress.averageWpm() | number: '1.0-0') ?? 0" unit="WPM" />
              <ts-stat-card label="Tests taken" [value]="progress.results().length" />
            </div>

            <div class="overflow-x-auto rounded-xl border border-border bg-surface shadow-1">
              <table mat-table [dataSource]="progress.results()" class="min-w-[560px] bg-transparent!">
                <caption class="sr-only">Completed tests, newest first</caption>
                <ng-container matColumnDef="date">
                  <th mat-header-cell *matHeaderCellDef scope="col">Date</th>
                  <td mat-cell *matCellDef="let r">
                    <a class="font-medium text-accent underline-offset-2 hover:underline" [routerLink]="['/results', r.id]">
                      {{ r.completedAt | date: 'MMM d, y, h:mm a' }}
                    </a>
                  </td>
                </ng-container>
                <ng-container matColumnDef="duration">
                  <th mat-header-cell *matHeaderCellDef scope="col">Duration</th>
                  <td mat-cell *matCellDef="let r" class="tabular-nums">{{ r.duration }}s</td>
                </ng-container>
                <ng-container matColumnDef="wpm">
                  <th mat-header-cell *matHeaderCellDef scope="col">WPM</th>
                  <td mat-cell *matCellDef="let r" class="font-semibold tabular-nums">{{ r.wpm }}</td>
                </ng-container>
                <ng-container matColumnDef="accuracy">
                  <th mat-header-cell *matHeaderCellDef scope="col">Accuracy</th>
                  <td mat-cell *matCellDef="let r" class="tabular-nums">{{ r.accuracy | number: '1.0-1' }}%</td>
                </ng-container>
                <ng-container matColumnDef="errors">
                  <th mat-header-cell *matHeaderCellDef scope="col">Errors</th>
                  <td mat-cell *matCellDef="let r" class="tabular-nums">{{ r.incorrectCharacters }}</td>
                </ng-container>
                <tr mat-header-row *matHeaderRowDef="columns"></tr>
                <tr mat-row *matRowDef="let row; columns: columns"></tr>
              </table>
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
  protected readonly columns = ['date', 'duration', 'wpm', 'accuracy', 'errors'];

  protected confirmClear(): void {
    this.dialog
      .open<ClearHistoryDialog, void, boolean>(ClearHistoryDialog)
      .afterClosed()
      .subscribe((clear) => {
        if (clear) this.progress.clear();
      });
  }
}
