import { Component, input, model } from '@angular/core';
import { MatButtonToggle, MatButtonToggleGroup } from '@angular/material/button-toggle';
import { TEST_DURATIONS, TestDuration } from '../../models/test-config';
import { formatDuration } from '../format';

/** Duration selector. Arrow keys move between options (Material radiogroup semantics). */
@Component({
  selector: 'ts-duration-picker',
  imports: [MatButtonToggleGroup, MatButtonToggle],
  template: `
    <mat-button-toggle-group
      hideSingleSelectionIndicator
      [attr.aria-label]="label()"
      [value]="value()"
      (change)="value.set($event.value)"
    >
      @for (duration of durations; track duration) {
        <mat-button-toggle [value]="duration" [aria-label]="duration + ' seconds'">
          <span class="tabular-nums">{{ format(duration) }}</span>
        </mat-button-toggle>
      }
    </mat-button-toggle-group>
  `,
})
export class DurationPicker {
  readonly value = model.required<TestDuration>();
  readonly label = input('Test duration');
  protected readonly durations = TEST_DURATIONS;
  protected readonly format = formatDuration;
}
