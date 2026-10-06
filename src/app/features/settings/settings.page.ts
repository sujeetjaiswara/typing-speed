import { Component, DOCUMENT, effect, inject, linkedSignal } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { form, FormField } from '@angular/forms/signals';
import { MatButton } from '@angular/material/button';
import { MatDialog } from '@angular/material/dialog';
import { MatIcon } from '@angular/material/icon';
import { MatRadioButton, MatRadioGroup } from '@angular/material/radio';
import { MatSlideToggle } from '@angular/material/slide-toggle';
import { MatSnackBar } from '@angular/material/snack-bar';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { Clock } from '../../core/clock';
import { DEFAULT_SETTINGS, ThemePreference, UserSettings } from '../../models/settings';
import { isTestResult } from '../../models/test-result';
import { ClearHistoryDialog } from '../../shared/ui/clear-history-dialog';
import { DurationPicker } from '../../shared/ui/duration-picker';
import { SettingsRow } from '../../shared/ui/settings-row';
import { SettingsSection } from '../../shared/ui/settings-section';
import { ProgressStore } from '../../store/progress.store';
import { SettingsStore } from '../../store/settings.store';

interface ThemeOption {
  readonly value: ThemePreference;
  readonly label: string;
}

@Component({
  selector: 'ts-settings-page',
  imports: [
    DurationPicker,
    FormField,
    MatButton,
    MatIcon,
    MatRadioButton,
    MatRadioGroup,
    MatSlideToggle,
    RouterLink,
    SettingsRow,
    SettingsSection,
  ],
  template: `
    <div>
      <h1 class="text-2xl font-bold sm:text-3xl">Settings</h1>
      <p class="mt-1 text-fg-secondary">Changes save automatically on this device.</p>
    </div>

    <div class="mt-6 grid gap-8 lg:grid-cols-[12rem_minmax(0,1fr)]">
      <nav aria-label="Settings sections" class="sticky top-24 hidden self-start lg:block">
        <ul class="flex flex-col gap-1">
          @for (section of sections; track section.id) {
            <li>
              <a
                routerLink="."
                [fragment]="section.id"
                [attr.aria-current]="fragment() === section.id ? 'location' : null"
                class="block rounded-md border-s-2 border-transparent px-3 py-2 text-sm font-medium text-fg-secondary transition-colors hover:bg-surface-raised hover:text-fg aria-[current]:border-accent aria-[current]:bg-surface-raised aria-[current]:text-fg"
                >{{ section.label }}</a
              >
            </li>
          }
        </ul>
      </nav>

      <div class="flex max-w-3xl flex-col gap-6 lg:max-w-none">
        <ts-settings-section sectionId="appearance" heading="Appearance">
          <ts-settings-row
            rowId="theme"
            label="Theme"
            description="Match system follows your device's light or dark mode."
          >
            <mat-radio-group
              class="flex flex-wrap gap-x-4"
              aria-labelledby="theme-label"
              aria-describedby="theme-desc"
              [formField]="settingsForm.theme"
            >
              @for (option of themeOptions; track option.value) {
                <mat-radio-button [value]="option.value">{{ option.label }}</mat-radio-button>
              }
            </mat-radio-group>
          </ts-settings-row>
        </ts-settings-section>

        <ts-settings-section sectionId="typing" heading="Typing">
          <ts-settings-row
            rowId="duration"
            label="Default duration"
            description="Used when you start a test from Home."
          >
            <ts-duration-picker
              class="ts-compact-toggle"
              label="Default duration"
              [formField]="settingsForm.defaultDuration"
            />
          </ts-settings-row>
          <ts-settings-row
            rowId="keyboard"
            label="On-screen keyboard"
            description="Highlights the next key. Helps you learn touch typing."
          >
            <mat-slide-toggle
              hideIcon
              aria-labelledby="keyboard-label"
              aria-describedby="keyboard-desc"
              [formField]="settingsForm.showKeyboard"
            />
          </ts-settings-row>
          <ts-settings-row
            rowId="live-wpm"
            label="Live WPM"
            description="Hide it if watching your speed makes you rush."
          >
            <mat-slide-toggle
              hideIcon
              aria-labelledby="live-wpm-label"
              aria-describedby="live-wpm-desc"
              [formField]="settingsForm.showLiveWpm"
            />
          </ts-settings-row>
          <ts-settings-row
            rowId="live-errors"
            label="Live accuracy and errors"
            description="Shows mistakes as they happen during a test."
          >
            <mat-slide-toggle
              hideIcon
              aria-labelledby="live-errors-label"
              aria-describedby="live-errors-desc"
              [formField]="settingsForm.showLiveErrors"
            />
          </ts-settings-row>
        </ts-settings-section>

        <ts-settings-section sectionId="accessibility" heading="Accessibility">
          <ts-settings-row
            rowId="motion"
            label="Reduce motion"
            description="Turns off animations. Always on when your device asks for reduced motion."
          >
            <mat-slide-toggle
              hideIcon
              aria-labelledby="motion-label"
              aria-describedby="motion-desc"
              [formField]="settingsForm.reduceMotion"
            />
          </ts-settings-row>
        </ts-settings-section>

        <ts-settings-section sectionId="data" heading="Data">
          <ts-settings-row
            rowId="export"
            label="Back up history"
            description="History lives only in this browser. Download a copy, or restore one."
          >
            <div class="flex flex-wrap gap-2">
              <button
                mat-stroked-button
                type="button"
                [disabled]="progress.results().length === 0"
                (click)="exportHistory()"
              >
                <mat-icon aria-hidden="true">download</mat-icon>
                Export
              </button>
              <button mat-stroked-button type="button" (click)="fileInput.click()">
                <mat-icon aria-hidden="true">upload</mat-icon>
                Import
              </button>
              <input
                #fileInput
                type="file"
                accept="application/json,.json"
                class="hidden"
                (change)="importHistory(fileInput)"
              />
            </div>
          </ts-settings-row>
          <ts-settings-row
            rowId="reset"
            label="Reset settings"
            description="Puts every setting on this page back to its default."
          >
            <button mat-stroked-button type="button" (click)="resetSettings()">Reset</button>
          </ts-settings-row>
          <ts-settings-row
            rowId="clear"
            label="Clear history"
            description="Deletes every saved result on this device."
          >
            <button
              mat-button
              type="button"
              class="ts-danger"
              [disabled]="progress.results().length === 0"
              (click)="confirmClear()"
            >
              <mat-icon aria-hidden="true">delete_sweep</mat-icon>
              Clear history
            </button>
          </ts-settings-row>
        </ts-settings-section>
      </div>
    </div>
  `,
})
export class SettingsPage {
  private readonly store = inject(SettingsStore);
  protected readonly progress = inject(ProgressStore);
  private readonly dialog = inject(MatDialog);
  private readonly snackBar = inject(MatSnackBar);
  private readonly clock = inject(Clock);
  private readonly document = inject(DOCUMENT);

  protected readonly sections = [
    { id: 'appearance', label: 'Appearance' },
    { id: 'typing', label: 'Typing' },
    { id: 'accessibility', label: 'Accessibility' },
    { id: 'data', label: 'Data' },
  ] as const;
  protected readonly fragment = toSignal(inject(ActivatedRoute).fragment);

  protected readonly themeOptions: readonly ThemeOption[] = [
    { value: 'system', label: 'Match system' },
    { value: 'light', label: 'Light' },
    { value: 'dark', label: 'Dark' },
  ];

  /** Follows the store so changes made elsewhere (e.g. the header toggle) show up here. */
  private readonly model = linkedSignal<UserSettings>(() => this.snapshot());

  protected readonly settingsForm = form(this.model);

  constructor() {
    effect(() => this.store.replaceAll(this.model()));
  }

  protected exportHistory(): void {
    const view = this.document.defaultView;
    if (!view) return;
    const blob = new Blob([JSON.stringify(this.progress.results(), null, 2)], {
      type: 'application/json',
    });
    const url = view.URL.createObjectURL(blob);
    const link = this.document.createElement('a');
    link.href = url;
    link.download = `typingspeed-history-${this.clock.isoTimestamp().slice(0, 10)}.json`;
    link.click();
    view.URL.revokeObjectURL(url);
  }

  protected async importHistory(input: HTMLInputElement): Promise<void> {
    const file = input.files?.[0];
    // Reset so choosing the same file again still fires `change`.
    input.value = '';
    if (!file) return;
    try {
      const parsed: unknown = JSON.parse(await file.text());
      if (!Array.isArray(parsed) || !parsed.every(isTestResult))
        throw new Error('Not a history backup');
      const added = this.progress.importResults(parsed);
      this.snackBar.open(
        added === 0
          ? 'No new tests in that file'
          : `Imported ${added} test${added === 1 ? '' : 's'}`,
        'OK',
        {
          duration: 5000,
        },
      );
    } catch {
      this.snackBar.open("That file isn't a TypingSpeed history backup", 'OK', { duration: 6000 });
    }
  }

  protected resetSettings(): void {
    const previous = this.snapshot();
    this.store.replaceAll(DEFAULT_SETTINGS);
    this.snackBar
      .open('Settings reset', 'Undo', { duration: 6000 })
      .onAction()
      .subscribe(() => this.store.replaceAll(previous));
  }

  protected confirmClear(): void {
    this.dialog
      .open<ClearHistoryDialog, void, boolean>(ClearHistoryDialog)
      .afterClosed()
      .subscribe((clear) => {
        if (clear) this.progress.clear();
      });
  }

  private snapshot(): UserSettings {
    return {
      theme: this.store.theme(),
      showKeyboard: this.store.showKeyboard(),
      showLiveWpm: this.store.showLiveWpm(),
      showLiveErrors: this.store.showLiveErrors(),
      defaultDuration: this.store.defaultDuration(),
      reduceMotion: this.store.reduceMotion(),
    };
  }
}
