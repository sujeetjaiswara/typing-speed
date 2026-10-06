import { NgOptimizedImage } from '@angular/common';
import { Component, ElementRef, inject, viewChild } from '@angular/core';
import { MatIconButton } from '@angular/material/button';
import { MatIcon } from '@angular/material/icon';
import { RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';
import { SettingsStore } from './store/settings.store';

interface NavItem {
  readonly path: string;
  readonly label: string;
  readonly icon: string;
  readonly exact: boolean;
}

@Component({
  selector: 'ts-root',
  imports: [NgOptimizedImage, RouterOutlet, RouterLink, RouterLinkActive, MatIcon, MatIconButton],
  templateUrl: './app.html',
  host: { class: 'flex min-h-dvh flex-col bg-bg text-fg' },
})
export class App {
  protected readonly settings = inject(SettingsStore);
  private readonly main = viewChild.required<ElementRef<HTMLElement>>('main');

  protected readonly nav: readonly NavItem[] = [
    { path: '/', label: 'Home', icon: 'home', exact: true },
    { path: '/test', label: 'Test', icon: 'keyboard', exact: false },
    { path: '/history', label: 'History', icon: 'history', exact: false },
    { path: '/settings', label: 'Settings', icon: 'settings', exact: false },
  ];

  /** `<base href="/">` resolves a bare `#main` to the home page, so move focus in place instead. */
  protected skipToContent(event: Event): void {
    event.preventDefault();
    this.main().nativeElement.focus();
  }
}
