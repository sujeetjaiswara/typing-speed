import { DecimalPipe } from '@angular/common';
import { Component, computed, inject, linkedSignal } from '@angular/core';
import { MatAnchor, MatButton } from '@angular/material/button';
import { MatIcon } from '@angular/material/icon';
import { Router, RouterLink } from '@angular/router';
import { TestDuration } from '../../models/test-config';
import { DurationPicker } from '../../shared/ui/duration-picker';
import { EmptyState } from '../../shared/ui/empty-state';
import { ErrorState } from '../../shared/ui/error-state';
import { Loading } from '../../shared/ui/loading';
import { StatCard, StatTone } from '../../shared/ui/stat-card';
import { RecentTests } from './recent-tests';
import { WpmTrend } from './wpm-trend';
import { ProgressStore } from '../../store/progress.store';
import { SettingsStore } from '../../store/settings.store';

@Component({
  selector: 'ts-home-page',
  imports: [DecimalPipe, DurationPicker, EmptyState, ErrorState, Loading, MatAnchor, MatButton, MatIcon, RecentTests, RouterLink, StatCard, WpmTrend],
  template: `
    <div class="flex flex-col gap-10">
      <section aria-labelledby="hero-title" class="rounded-2xl border border-border bg-surface px-6 py-10 text-center sm:px-10 sm:py-14">
        <h1 id="hero-title" class="text-3xl font-bold tracking-tight sm:text-5xl">
          How fast can you <span class="text-accent">type</span>?
        </h1>
        <p class="mx-auto mt-3 max-w-xl text-lg text-balance text-fg-secondary">
          Take a quick test, see your speed and accuracy in real time, and track how you improve.
        </p>
        <div class="mt-8 flex flex-col items-center gap-5">
          <ts-duration-picker [(value)]="duration" label="Choose test duration" />
          <button mat-flat-button type="button" class="h-12! px-8! text-base!" (click)="start()">
            <mat-icon aria-hidden="true">play_arrow</mat-icon>
            Start {{ duration() }}s test
          </button>
          <p class="-mt-2 hidden text-sm text-fg-muted md:block">
            or press <kbd class="rounded border border-border bg-surface-raised px-1.5 py-0.5 font-sans text-xs font-medium text-fg">Enter</kbd>
          </p>
        </div>
      </section>

      <section aria-labelledby="recent-title" class="flex flex-col gap-4">
        <div class="flex items-center justify-between gap-4">
          <h2 id="recent-title" class="text-xl font-semibold">Your progress</h2>
          @if (progress.results().length > 0) {
            <a mat-button routerLink="/history" class="-me-3">See all</a>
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
            @if (insights(); as i) {
              <div class="grid grid-cols-2 gap-4 lg:grid-cols-4">
                <ts-stat-card label="Last speed" [value]="i.latest.wpm" unit="WPM" [hint]="i.speed.text" [hintTone]="i.speed.tone" />
                <ts-stat-card
                  label="Last accuracy"
                  [value]="(i.latest.accuracy | number: '1.0-1') + '%'"
                  [hint]="i.accuracy.text"
                  [hintTone]="i.accuracy.tone"
                />
                <ts-stat-card label="Best speed" [value]="progress.bestWpm()" unit="WPM" [hint]="i.best.text" [hintTone]="i.best.tone" />
                <ts-stat-card label="Tests taken" [value]="progress.results().length" [hint]="i.average" />
              </div>
              <div class="grid gap-4 lg:grid-cols-5">
                <ts-wpm-trend class="lg:col-span-3" [results]="progress.results()" />
                <ts-recent-tests class="lg:col-span-2" [results]="recent()" />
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
  host: {
    '(document:keydown.enter)': 'startFromKeyboard($event)',
  },
})
export class HomePage {
  protected readonly progress = inject(ProgressStore);
  private readonly settings = inject(SettingsStore);
  private readonly router = inject(Router);

  protected readonly duration = linkedSignal<TestDuration>(() => this.settings.defaultDuration());

  /** Context for each stat so the numbers say whether they're good, not just what they are. */
  protected readonly insights = computed(() => {
    const results = this.progress.results();
    const latest = results[0];
    if (!latest) return null;
    const hasPrevious = results.length > 1;
    // Round once and reuse, so the speed delta matches the average shown on the next card.
    const average = Math.round(this.progress.averageWpm());
    return {
      latest,
      speed: speedHint(latest.wpm, average, hasPrevious),
      accuracy: accuracyHint(latest.accuracy),
      best: bestHint(latest.wpm, this.progress.bestWpm(), hasPrevious),
      average: `Avg ${average} WPM`,
    };
  });

  protected readonly recent = computed(() => this.progress.results().slice(0, 5));

  /** Enter anywhere on the page starts a test, unless a control has focus and owns the key. */
  protected startFromKeyboard(event: Event): void {
    const target = event.target instanceof Element ? event.target : null;
    if (event.defaultPrevented || target?.closest('a, button, input, textarea, select, [role="button"], [contenteditable]')) return;
    event.preventDefault();
    this.start();
  }

  protected start(): void {
    void this.router.navigate(['/test'], { queryParams: { d: this.duration() } });
  }
}

interface Hint {
  readonly text: string;
  readonly tone: StatTone;
}

function speedHint(wpm: number, average: number, hasPrevious: boolean): Hint {
  if (!hasPrevious) return { text: 'First test', tone: 'neutral' };
  const delta = wpm - average;
  if (delta > 0) return { text: `▲ ${delta} above your avg`, tone: 'positive' };
  if (delta < 0) return { text: `▼ ${-delta} below your avg`, tone: 'negative' };
  return { text: 'Right at your avg', tone: 'neutral' };
}

function accuracyHint(accuracy: number): Hint {
  if (accuracy >= 95) return { text: 'Great accuracy', tone: 'positive' };
  if (accuracy >= 90) return { text: 'Good, aim for 95%+', tone: 'neutral' };
  return { text: 'Slow down to cut errors', tone: 'negative' };
}

function bestHint(wpm: number, best: number, hasPrevious: boolean): Hint {
  if (hasPrevious && wpm >= best) return { text: 'New personal best!', tone: 'positive' };
  if (!hasPrevious) return { text: 'Personal best', tone: 'neutral' };
  return { text: `Last test was ${best - wpm} WPM short`, tone: 'neutral' };
}
