import { Component, input } from '@angular/core';
import { MatIcon } from '@angular/material/icon';

/** Friendly placeholder for screens with nothing to show yet. Project actions via content. */
@Component({
  selector: 'ts-empty-state',
  imports: [MatIcon],
  template: `
    <mat-icon class="size-12! text-5xl! text-fg-muted" aria-hidden="true">{{ icon() }}</mat-icon>
    <h2 class="mt-3 text-xl font-semibold text-fg">{{ title() }}</h2>
    @if (message()) {
      <p class="mt-1 max-w-md text-fg-secondary">{{ message() }}</p>
    }
    <div class="mt-5 flex flex-wrap justify-center gap-3">
      <ng-content />
    </div>
  `,
  host: {
    class:
      'flex flex-col items-center rounded-xl border border-dashed border-border bg-surface px-6 py-10 text-center',
  },
})
export class EmptyState {
  readonly icon = input('inbox');
  readonly title = input.required<string>();
  readonly message = input<string>();
}
