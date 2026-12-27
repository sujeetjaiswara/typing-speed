import { Component, input } from '@angular/core';

/**
 * One setting: label and description on the left, the projected control on the right.
 * Point the control's aria-labelledby / aria-describedby at `<rowId>-label` / `<rowId>-desc`.
 */
@Component({
  selector: 'ts-settings-row',
  template: `
    <div class="min-w-0 flex-1 basis-60">
      <span [id]="rowId() + '-label'" class="block font-medium text-fg">{{ label() }}</span>
      @if (description()) {
        <span [id]="rowId() + '-desc'" class="mt-0.5 block text-sm text-fg-muted">{{ description() }}</span>
      }
    </div>
    <div class="max-w-full">
      <ng-content />
    </div>
  `,
  host: {
    class: 'flex flex-wrap items-center justify-between gap-x-6 gap-y-3 py-4 first:pt-3',
  },
})
export class SettingsRow {
  readonly rowId = input.required<string>();
  readonly label = input.required<string>();
  readonly description = input<string>();
}
