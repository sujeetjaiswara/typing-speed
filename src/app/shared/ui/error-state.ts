import { Component, input, output } from '@angular/core';
import { MatButton } from '@angular/material/button';
import { MatIcon } from '@angular/material/icon';

@Component({
  selector: 'ts-error-state',
  imports: [MatButton, MatIcon],
  template: `
    <mat-icon class="size-12! text-5xl! text-wrong" aria-hidden="true">error</mat-icon>
    <h2 class="mt-3 text-xl font-semibold text-fg">{{ title() }}</h2>
    <p class="mt-1 max-w-md text-fg-secondary">{{ message() }}</p>
    <button mat-flat-button class="mt-5" type="button" (click)="retry.emit()">
      <mat-icon aria-hidden="true">refresh</mat-icon>
      Try again
    </button>
  `,
  host: {
    role: 'alert',
    class: 'flex flex-col items-center rounded-xl border border-border bg-surface px-6 py-10 text-center',
  },
})
export class ErrorState {
  readonly title = input('Something went wrong');
  readonly message = input('Please try again.');
  readonly retry = output();
}
