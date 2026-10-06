import { LiveAnnouncer } from '@angular/cdk/a11y';
import {
  afterNextRender,
  Component,
  computed,
  DestroyRef,
  DOCUMENT,
  effect,
  inject,
  Injector,
  input,
  OnDestroy,
  untracked,
  viewChild,
} from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { MatButton, MatIconButton } from '@angular/material/button';
import { MatDialog } from '@angular/material/dialog';
import { MatIcon } from '@angular/material/icon';
import { MatTooltip } from '@angular/material/tooltip';
import { Router } from '@angular/router';
import { TypingInput } from '../../core/typing-engine/typing-engine';
import { isTestDuration, TestDuration } from '../../models/test-config';
import { DurationPicker } from '../../shared/ui/duration-picker';
import { ErrorState } from '../../shared/ui/error-state';
import { Keyboard } from '../../shared/ui/keyboard/keyboard';
import { Loading } from '../../shared/ui/loading';
import { SettingsStore } from '../../store/settings.store';
import { TypingTestStore } from '../../store/typing-test.store';
import { EndTestDialog } from './end-test-dialog';
import { TypingMetrics } from './typing-metrics';
import { TypingText } from './typing-text';

@Component({
  selector: 'ts-typing-test-page',
  imports: [
    DurationPicker,
    ErrorState,
    Keyboard,
    Loading,
    MatButton,
    MatIcon,
    MatIconButton,
    MatTooltip,
    TypingMetrics,
    TypingText,
  ],
  template: `
    <div class="mx-auto flex max-w-250 flex-col gap-6">
      <!-- Returning typists know where they are; the heading stays for assistive tech. -->
      <h1 class="sr-only">Typing test</h1>

      <div class="flex flex-wrap items-center justify-between gap-4">
        <ts-typing-metrics
          [wpm]="store.wpm()"
          [accuracy]="store.accuracy()"
          [errors]="store.errors()"
          [seconds]="store.remainingSeconds()"
          [warning]="store.isWarning()"
          [critical]="store.isCritical()"
          [running]="store.status() === 'running'"
          [showWpm]="settings.showLiveWpm()"
          [showErrors]="settings.showLiveErrors()"
        />
        @if (store.status() === 'running') {
          <!-- A disabled toggle group greys out the selection; a static chip reads cleaner. -->
          <span class="flex h-12 items-center rounded-full border border-border px-5 text-sm font-medium text-fg-secondary tabular-nums">
            {{ store.config().duration }}s test
          </span>
        } @else {
          <ts-duration-picker [value]="store.config().duration" (valueChange)="changeDuration($event)" />
        }
      </div>

      @switch (store.loadStatus()) {
        @case ('loading') {
          <div class="rounded-xl border border-border bg-surface p-5 sm:p-8">
            <ts-loading label="Loading text…" />
          </div>
        }
        @case ('error') {
          <ts-error-state
            title="Couldn't load the text"
            message="We couldn't prepare a typing passage. Check your connection and try again."
            (retry)="restart()"
          />
        }
        @case ('ready') {
          <ts-typing-text
            [words]="store.words()"
            [status]="store.status()"
            [disabled]="store.status() === 'completed'"
            (typed)="onTyped($event)"
            (escape)="restart()"
          />
        }
      }

      <div class="flex flex-wrap items-center gap-3">
        <button mat-stroked-button type="button" (click)="restart()">
          <mat-icon aria-hidden="true">restart_alt</mat-icon>
          Restart
          <kbd class="ml-1 rounded-xs border border-border px-1 font-sans text-xs text-fg-secondary">Esc</kbd>
        </button>
        @if (store.status() === 'running') {
          <button mat-stroked-button type="button" (click)="confirmEnd()">
            <mat-icon aria-hidden="true">stop</mat-icon>
            End test
          </button>
        }
        <button
          mat-icon-button
          type="button"
          class="ml-auto hidden! md:inline-flex!"
          [attr.aria-label]="settings.showKeyboard() ? 'Hide on-screen keyboard' : 'Show on-screen keyboard'"
          [attr.aria-pressed]="settings.showKeyboard()"
          [matTooltip]="settings.showKeyboard() ? 'Hide keyboard' : 'Show keyboard'"
          (click)="settings.setShowKeyboard(!settings.showKeyboard())"
        >
          <mat-icon aria-hidden="true">{{ settings.showKeyboard() ? 'keyboard_hide' : 'keyboard' }}</mat-icon>
        </button>
      </div>

      @if (settings.showKeyboard()) {
        <ts-keyboard
          class="mx-auto hidden! md:flex!"
          [nextChar]="store.status() === 'completed' ? null : store.nextChar()"
          [lastKey]="store.lastKeystroke()?.key ?? null"
          [lastKeyCorrect]="store.lastKeystroke()?.correct ?? true"
        />
      }
    </div>
  `,
  host: { '(document:keydown)': 'onDocumentKeydown($event)' },
})
export class TypingTestPage implements OnDestroy {
  /** Bound from the `?d=` query param. */
  readonly d = input<string>();

  protected readonly store = inject(TypingTestStore);
  protected readonly settings = inject(SettingsStore);
  private readonly router = inject(Router);
  private readonly dialog = inject(MatDialog);
  private readonly announcer = inject(LiveAnnouncer);
  private readonly injector = inject(Injector);
  private readonly destroyRef = inject(DestroyRef);
  private readonly document = inject(DOCUMENT);
  private readonly typingText = viewChild(TypingText);

  private readonly duration = computed<TestDuration>(() => {
    const parsed = Number(this.d());
    return isTestDuration(parsed) ? parsed : this.settings.defaultDuration();
  });

  constructor() {
    effect(() => {
      const duration = this.duration();
      untracked(() => void this.store.restart({ duration }));
    });

    effect(() => {
      if (this.store.loadStatus() === 'ready' && this.store.status() === 'idle') this.focusText();
    });

    effect(() => {
      const result = this.store.result();
      if (this.store.status() === 'completed' && result) {
        untracked(() => {
          void this.announcer.announce('Test complete', 'polite');
          void this.router.navigate(['/results', result.id]);
        });
      }
    });

    effect(() => {
      if (this.store.status() === 'running') void this.announcer.announce('Test started', 'polite');
    });

    effect(() => {
      if (this.store.status() === 'running' && this.store.isWarning()) {
        void this.announcer.announce('10 seconds left', 'polite');
      }
    });
  }

  ngOnDestroy(): void {
    this.store.stop();
  }

  protected onTyped(input: TypingInput): void {
    this.store.input(input);
  }

  protected changeDuration(duration: TestDuration): void {
    void this.router.navigate([], { queryParams: { d: duration }, replaceUrl: true });
  }

  protected restart(): void {
    void this.store.restart();
  }

  protected confirmEnd(): void {
    this.store.pause();
    this.dialog
      .open<EndTestDialog, void, boolean>(EndTestDialog, { restoreFocus: false })
      .afterClosed()
      // The dialog also closes on navigation; by then this page is gone and must not resume.
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe((end) => {
        if (end) {
          void this.store.abort();
        } else {
          this.store.resume();
          this.focusText();
        }
      });
  }

  /** Typing anywhere on the page (outside other controls) jumps into the test. */
  protected onDocumentKeydown(event: KeyboardEvent): void {
    if (event.ctrlKey || event.metaKey || event.altKey || this.dialog.openDialogs.length > 0) return;
    const target = event.target as HTMLElement | null;
    const isBody = !target || target === this.document.body || target.id === 'main';
    if (!isBody) return;
    if (event.key === 'Escape') {
      this.restart();
    } else if (event.key.length === 1) {
      // Browsers don't redeliver a keystroke to a newly focused field, so forward it ourselves
      // and cancel the default to rule out a double insert.
      const typingText = this.typingText();
      if (!typingText) return;
      event.preventDefault();
      typingText.focus();
      this.store.input({ type: 'insert', text: event.key });
    }
  }

  private focusText(): void {
    afterNextRender(() => this.typingText()?.focus(), { injector: this.injector });
  }
}
