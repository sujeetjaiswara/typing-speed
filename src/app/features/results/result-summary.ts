import { DecimalPipe } from '@angular/common';
import { Component, computed, input } from '@angular/core';
import { TestResult } from '../../models/test-result';
import { Hint } from '../../shared/result-insights';
import { StatCard } from '../../shared/ui/stat-card';

/** Headline speed and accuracy, then the secondary metrics, each with a one-line explanation. */
@Component({
  selector: 'ts-result-summary',
  imports: [StatCard, DecimalPipe],
  template: `
    <div class="grid grid-cols-1 gap-4 sm:grid-cols-2">
      <ts-stat-card
        label="Speed"
        [value]="result().wpm"
        unit="WPM"
        [emphasis]="true"
        [hint]="speedHint()?.text"
        [hintTone]="speedHint()?.tone ?? 'neutral'"
      />
      <ts-stat-card
        label="Accuracy"
        [value]="(result().accuracy | number: '1.0-1') + '%'"
        [emphasis]="true"
        [hint]="accuracyHint()?.text"
        [hintTone]="accuracyHint()?.tone ?? 'neutral'"
      />
    </div>

    <div class="mt-4 grid grid-cols-2 gap-4 lg:grid-cols-4">
      <ts-stat-card label="Raw speed" [value]="result().rawWpm" unit="WPM" hint="Every character typed, errors included" />
      <ts-stat-card label="Peak speed" [value]="result().peakWpm" unit="WPM" hint="Fastest second, correct characters only" />
      <ts-stat-card
        label="Consistency"
        [value]="(result().consistency | number: '1.0-0') + '%'"
        hint="How steady your pace was second to second"
      />
      <div class="col-span-2 rounded-lg border border-border bg-surface p-4 lg:col-span-1">
        <span class="block text-xs font-medium tracking-wide text-fg-muted uppercase">Characters</span>
        <p class="mt-2 flex flex-wrap gap-x-3 gap-y-1 text-sm text-fg-secondary">
          <span><span class="text-lg font-bold text-fg tabular-nums">{{ result().correctCharacters }}</span> correct</span>
          <span><span class="text-lg font-bold text-fg tabular-nums">{{ result().incorrectCharacters }}</span> wrong</span>
          <span><span class="text-lg font-bold text-fg tabular-nums">{{ result().backspaces }}</span> corrected</span>
        </p>
        <!-- Decorative: the counts above carry the same information. -->
        <div class="mt-2 flex h-1.5 overflow-hidden rounded-full bg-surface-raised" aria-hidden="true">
          <span class="bg-ok" [style.width.%]="correctShare()"></span>
          <span class="bg-wrong" [style.width.%]="100 - correctShare()"></span>
        </div>
      </div>
    </div>
  `,
})
export class ResultSummary {
  readonly result = input.required<TestResult>();
  /** Omitted for runs that don't count, where comparisons would mislead. */
  readonly speedHint = input<Hint | null>(null);
  readonly accuracyHint = input<Hint | null>(null);

  protected readonly correctShare = computed(() => {
    const { correctCharacters, incorrectCharacters } = this.result();
    const total = correctCharacters + incorrectCharacters;
    return total === 0 ? 100 : (correctCharacters / total) * 100;
  });
}
