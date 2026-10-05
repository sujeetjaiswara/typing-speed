import { Component, input } from '@angular/core';

/** Skeleton placeholder. Announces its label to assistive tech via role="status". */
@Component({
  selector: 'ts-loading',
  template: `
    <span class="sr-only">{{ label() }}</span>
    @for (line of lineWidths; track $index) {
      <span class="block h-5 animate-pulse rounded-sm bg-surface-raised" [style.width]="line"></span>
    }
  `,
  host: { role: 'status', class: 'flex flex-col gap-4 py-2' },
})
export class Loading {
  readonly label = input('Loading…');
  protected readonly lineWidths = ['100%', '92%', '64%'];
}
