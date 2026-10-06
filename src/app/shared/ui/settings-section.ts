import { Component, computed, input } from '@angular/core';

/** Titled card that stacks `ts-settings-row`s with dividers between them. */
@Component({
  selector: 'ts-settings-section',
  template: `
    <h2 [id]="headingId()" class="text-lg font-semibold">{{ heading() }}</h2>
    <div class="mt-1 divide-y divide-border">
      <ng-content />
    </div>
  `,
  host: {
    role: 'region',
    '[id]': 'sectionId()',
    '[attr.aria-labelledby]': 'headingId()',
    // Clears the sticky header when jumped to from the section nav.
    class: 'block scroll-mt-24 rounded-xl border border-border bg-surface px-6 pt-5 pb-2',
  },
})
export class SettingsSection {
  readonly heading = input.required<string>();
  readonly sectionId = input.required<string>();
  protected readonly headingId = computed(() => `${this.sectionId()}-title`);
}
