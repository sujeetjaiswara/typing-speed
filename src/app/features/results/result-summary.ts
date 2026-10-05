import { DecimalPipe } from '@angular/common';
import { Component, input } from '@angular/core';
import { TestResult } from '../../models/test-result';
import { StatCard } from '../../shared/ui/stat-card';

@Component({
  selector: 'ts-result-summary',
  imports: [StatCard, DecimalPipe],
  template: `
    <div class="grid grid-cols-2 gap-4 sm:grid-cols-4">
      <ts-stat-card class="col-span-2" label="Speed" [value]="result().wpm" unit="WPM" [emphasis]="true" />
      <ts-stat-card class="col-span-2" label="Accuracy" [value]="(result().accuracy | number: '1.0-1') + '%'" />
      <ts-stat-card label="Raw speed" [value]="result().rawWpm" unit="WPM" />
      <ts-stat-card label="Peak speed" [value]="result().peakWpm" unit="WPM" />
      <ts-stat-card label="Consistency" [value]="result().consistency + '%'" />
      <ts-stat-card label="Duration" [value]="result().duration" unit="s" />
      <ts-stat-card label="Correct chars" [value]="result().correctCharacters" />
      <ts-stat-card label="Errors" [value]="result().incorrectCharacters" />
      <ts-stat-card label="Backspaces" [value]="result().backspaces" />
      <ts-stat-card label="Difficulty" [value]="result().difficulty" />
    </div>
  `,
})
export class ResultSummary {
  readonly result = input.required<TestResult>();
}
