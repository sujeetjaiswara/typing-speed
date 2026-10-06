import { Component, effect, inject, linkedSignal } from '@angular/core';
import { form, FormField } from '@angular/forms/signals';
import { MatRadioButton, MatRadioGroup } from '@angular/material/radio';
import { MatSlideToggle } from '@angular/material/slide-toggle';
import { ThemePreference, UserSettings } from '../../models/settings';
import { DurationPicker } from '../../shared/ui/duration-picker';
import { SettingsStore } from '../../store/settings.store';

interface ThemeOption {
  readonly value: ThemePreference;
  readonly label: string;
}

@Component({
  selector: 'ts-settings-page',
  imports: [DurationPicker, FormField, MatRadioButton, MatRadioGroup, MatSlideToggle],
  template: `
    <div class="mx-auto flex max-w-2xl flex-col gap-6">
      <h1 class="text-2xl font-bold sm:text-3xl">Settings</h1>
      <p class="-mt-4 text-fg-secondary">Changes save automatically on this device.</p>

      <section aria-labelledby="appearance-title" class="rounded-xl border border-border bg-surface p-6">
        <h2 id="appearance-title" class="text-lg font-semibold">Appearance</h2>
        <span id="theme-label" class="mt-4 block text-sm font-medium text-fg-secondary">Theme</span>
        <mat-radio-group class="mt-2 flex flex-wrap gap-x-6 gap-y-2" aria-labelledby="theme-label" [formField]="settingsForm.theme">
          @for (option of themeOptions; track option.value) {
            <mat-radio-button [value]="option.value">{{ option.label }}</mat-radio-button>
          }
        </mat-radio-group>
      </section>

      <section aria-labelledby="test-title" class="flex flex-col gap-5 rounded-xl border border-border bg-surface p-6">
        <h2 id="test-title" class="text-lg font-semibold">Test preferences</h2>
        <div class="flex flex-wrap items-center justify-between gap-3">
          <span id="duration-label" class="text-sm font-medium text-fg-secondary">Default duration</span>
          <ts-duration-picker label="Default duration" [formField]="settingsForm.defaultDuration" />
        </div>
        <mat-slide-toggle [formField]="settingsForm.showKeyboard">Show on-screen keyboard</mat-slide-toggle>
        <mat-slide-toggle [formField]="settingsForm.showLiveWpm">Show live WPM during a test</mat-slide-toggle>
        <mat-slide-toggle [formField]="settingsForm.showLiveErrors">
          Show live accuracy and errors during a test
        </mat-slide-toggle>
      </section>
    </div>
  `,
})
export class SettingsPage {
  private readonly store = inject(SettingsStore);

  protected readonly themeOptions: readonly ThemeOption[] = [
    { value: 'system', label: 'Match system' },
    { value: 'light', label: 'Light' },
    { value: 'dark', label: 'Dark' },
  ];

  /** Follows the store so changes made elsewhere (e.g. the header toggle) show up here. */
  private readonly model = linkedSignal<UserSettings>(() => ({
    theme: this.store.theme(),
    showKeyboard: this.store.showKeyboard(),
    showLiveWpm: this.store.showLiveWpm(),
    showLiveErrors: this.store.showLiveErrors(),
    defaultDuration: this.store.defaultDuration(),
  }));

  protected readonly settingsForm = form(this.model);

  constructor() {
    effect(() => {
      const { theme, showKeyboard, showLiveWpm, showLiveErrors, defaultDuration } = this.model();
      this.store.setTheme(theme);
      this.store.setShowKeyboard(showKeyboard);
      this.store.setShowLiveWpm(showLiveWpm);
      this.store.setShowLiveErrors(showLiveErrors);
      this.store.setDefaultDuration(defaultDuration);
    });
  }
}
