import {
  afterRenderEffect,
  Component,
  ElementRef,
  input,
  output,
  signal,
  viewChild,
} from '@angular/core';
import { TypingInput } from '../../core/typing-engine/typing-engine';
import { CharState, RenderedWord, TestStatus } from '../../models/typing';

const CHAR_CLASSES: Record<CharState, string> = {
  untyped: 'text-fg-muted',
  // Solid bar before the character, so the caret is findable at a glance.
  current:
    'relative text-fg before:absolute before:top-[0.2em] before:bottom-[0.2em] before:left-0 before:w-0.5 before:-translate-x-1/2 before:rounded-full before:bg-accent',
  correct: 'text-correct',
  // Underline rather than a fill: adjacent mistakes stay distinct, wrong spaces stay visible,
  // and the error doesn't rely on color alone (WCAG 1.4.1).
  incorrect: 'text-wrong underline decoration-wrong decoration-2 underline-offset-[0.25em]',
};

/** Blink only while waiting for the first keystroke; a still caret is easier to track mid-test. */
const IDLE_CARET = 'before:animate-caret-blink';

/**
 * Keeping one character in the hidden textarea means mobile keyboards still
 * fire a deletion event when the typist presses backspace.
 */
const SENTINEL = ' ';

/**
 * Renders the target text and captures input through a visually hidden textarea,
 * which works with hardware keyboards, mobile soft keyboards and IMEs alike.
 */
@Component({
  selector: 'ts-typing-text',
  template: `
    <label class="sr-only" [for]="inputId">Type the text shown. Press Escape to restart.</label>
    <textarea
      #field
      class="absolute top-0 left-0 size-px resize-none overflow-hidden opacity-0"
      [id]="inputId"
      [attr.aria-describedby]="textId"
      autocapitalize="off"
      autocomplete="off"
      spellcheck="false"
      [attr.autocorrect]="'off'"
      [disabled]="disabled()"
      (beforeinput)="onBeforeInput($event)"
      (compositionstart)="composing = true"
      (compositionend)="onCompositionEnd($event)"
      (input)="resetField()"
      (keydown)="onKeydown($event)"
      (paste)="$event.preventDefault()"
      (drop)="$event.preventDefault()"
      (focus)="onFocus()"
      (blur)="focused.set(false)"
    ></textarea>

    <div
      #viewport
      class="relative h-[5.4em] overflow-hidden font-mono text-lg leading-[1.8] sm:text-[22px] lg:text-2xl"
      [class.blur-xs]="!focused() && status() !== 'completed'"
    >
      <p #content [id]="textId" class="m-0 transition-transform duration-200 ease-out">
        @for (word of words(); track word.index) {
          <span class="inline-block whitespace-pre">
            @for (c of word.chars; track c.index) {
              <span [class]="charClass(c.state)" [attr.data-current]="c.state === 'current' ? '' : null">{{ c.char }}</span>
            }
          </span>
        }
      </p>
    </div>

    @if (!focused() && !disabled()) {
      <div class="absolute inset-0 flex items-center justify-center rounded-xl" aria-hidden="true">
        <span class="flex items-center gap-2 rounded-full bg-surface px-4 py-2 text-sm font-medium text-fg shadow-2">
          {{ status() === 'running' ? 'Test running — click here to keep typing' : 'Ready? Click the text area or start typing.' }}
        </span>
      </div>
    }
  `,
  host: {
    class:
      'relative block cursor-text rounded-xl border bg-surface p-5 transition-colors sm:p-8',
    '[class.border-accent]': 'focused()',
    '[class.border-border]': '!focused()',
    '(click)': 'focus()',
  },
})
export class TypingText {
  readonly words = input.required<readonly RenderedWord[]>();
  readonly status = input.required<TestStatus>();
  readonly disabled = input(false);
  readonly typed = output<TypingInput>();
  readonly escape = output();

  protected readonly focused = signal(false);
  protected composing = false;
  protected readonly inputId = 'typing-input';
  protected readonly textId = 'typing-target';

  private readonly field = viewChild.required<ElementRef<HTMLTextAreaElement>>('field');
  private readonly viewport = viewChild.required<ElementRef<HTMLElement>>('viewport');
  private readonly content = viewChild.required<ElementRef<HTMLElement>>('content');

  constructor() {
    // Keep the current line as the second visible line so upcoming text stays in view.
    afterRenderEffect({
      earlyRead: () => {
        this.words();
        const current = this.content().nativeElement.querySelector<HTMLElement>('[data-current]');
        if (!current) return 0;
        const lineHeight = parseFloat(getComputedStyle(this.viewport().nativeElement).lineHeight);
        const line = Math.round(current.offsetTop / lineHeight);
        return Math.max(0, line - 1) * lineHeight;
      },
      write: (offset) => {
        this.content().nativeElement.style.transform = `translateY(-${offset()}px)`;
      },
    });
  }

  focus(): void {
    this.field().nativeElement.focus({ preventScroll: true });
  }

  protected charClass(state: CharState): string {
    return state === 'current' && this.status() === 'idle'
      ? `${CHAR_CLASSES.current} ${IDLE_CARET}`
      : CHAR_CLASSES[state];
  }

  protected onFocus(): void {
    this.focused.set(true);
    this.resetField();
  }

  protected onBeforeInput(event: InputEvent): void {
    if (event.isComposing || event.inputType === 'insertCompositionText') return;
    event.preventDefault();
    switch (event.inputType) {
      case 'insertText':
        if (event.data) this.typed.emit({ type: 'insert', text: event.data });
        break;
      case 'deleteContentBackward':
        this.typed.emit({ type: 'deleteChar' });
        break;
      case 'deleteWordBackward':
      case 'deleteSoftLineBackward':
        this.typed.emit({ type: 'deleteWord' });
        break;
    }
  }

  protected onCompositionEnd(event: CompositionEvent): void {
    this.composing = false;
    if (event.data) this.typed.emit({ type: 'insert', text: event.data });
    this.resetField();
  }

  protected onKeydown(event: KeyboardEvent): void {
    if (event.key === 'Escape') {
      event.preventDefault();
      this.escape.emit();
    } else if (event.key === 'Enter') {
      event.preventDefault();
    }
  }

  protected resetField(): void {
    if (this.composing) return;
    const field = this.field().nativeElement;
    field.value = SENTINEL;
    field.setSelectionRange(SENTINEL.length, SENTINEL.length);
  }
}
