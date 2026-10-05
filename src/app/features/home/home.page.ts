import { DecimalPipe } from '@angular/common';
import { Component, inject, linkedSignal } from '@angular/core';
import { MatAnchor, MatButton } from '@angular/material/button';
import { MatIcon } from '@angular/material/icon';
import { Router, RouterLink } from '@angular/router';
import { TestDuration } from '../../models/test-config';
import { DurationPicker } from '../../shared/ui/duration-picker';
import { EmptyState } from '../../shared/ui/empty-state';
import { ErrorState } from '../../shared/ui/error-state';
import { Loading } from '../../shared/ui/loading';
import { StatCard } from '../../shared/ui/stat-card';
import { ProgressStore } from '../../store/progress.store';
import { SettingsStore } from '../../store/settings.store';

@Component({
  selector: 'ts-home-page',
  imports: [DecimalPipe, DurationPicker, EmptyState, ErrorState, Loading, MatAnchor, MatButton, MatIcon, RouterLink, StatCard],
  template: `
    <div class="mx-auto flex max-w-300 flex-col gap-10">
      <section aria-labelledby="hero-title" class="rounded-2xl border border-border bg-surface px-6 py-10 text-center shadow-1 sm:px-10 sm:py-14">
        <h1 id="hero-title" class="text-3xl font-bold tracking-tight sm:text-5xl">
          How fast can you <span class="text-accent">type</span>?
        </h1>
        <p class="mx-auto mt-3 max-w-xl text-lg text-fg-secondary">
          Take a quick test, see your speed and accuracy in real time, and track how you improve.
        </p>
        <div class="mt-8 flex flex-col items-center gap-5">
          <ts-duration-picker [(value)]="duration" label="Choose test duration" />
          <button mat-flat-button type="button" class="h-12! px-8! text-base!" (click)="start()">
            <mat-icon aria-hidden="true">play_arrow</mat-icon>
            Start {{ duration() }}s test
          </button>
        </div>
      </section>

      <section aria-labelledby="recent-title" class="flex flex-col gap-4">
        <div class="flex items-center justify-between gap-4">
          <h2 id="recent-title" class="text-xl font-semibold">Your progress</h2>
          @if (progress.results().length > 0) {
            <a mat-button routerLink="/history">See all</a>
          }
        </div>

        @switch (progress.status()) {
          @case ('loading') {
            <ts-loading label="Loading your progress…" />
          }
          @case ('error') {
            <ts-error-state message="Your saved history couldn't be read." (retry)="progress.load()" />
          }
          @default {
            @if (progress.latest(); as latest) {
              <div class="grid grid-cols-2 gap-4 lg:grid-cols-4">
                <ts-stat-card label="Last speed" [value]="latest.wpm" unit="WPM" [emphasis]="true" />
                <ts-stat-card label="Last accuracy" [value]="(latest.accuracy | number: '1.0-1') + '%'" />
                <ts-stat-card label="Best speed" [value]="progress.bestWpm()" unit="WPM" />
                <ts-stat-card label="Tests taken" [value]="progress.results().length" />
              </div>
            } @else {
              <ts-empty-state
                icon="speed"
                title="No tests yet"
                message="Complete your first test and your speed, accuracy and best scores will show up here."
              >
                <a mat-stroked-button routerLink="/test" [queryParams]="{ d: duration() }">Take your first test</a>
              </ts-empty-state>
            }
          }
        }
      </section>
    </div>
  `,
})
export class HomePage {
  protected readonly progress = inject(ProgressStore);
  private readonly settings = inject(SettingsStore);
  private readonly router = inject(Router);

  protected readonly duration = linkedSignal<TestDuration>(() => this.settings.defaultDuration());

  protected start(): void {
    void this.router.navigate(['/test'], { queryParams: { d: this.duration() } });
  }
}
