import { NgOptimizedImage } from '@angular/common';
import { Component, inject } from '@angular/core';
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

  protected readonly nav: readonly NavItem[] = [
    { path: '/', label: 'Home', icon: 'home', exact: true },
    { path: '/test', label: 'Test', icon: 'keyboard', exact: false },
    { path: '/history', label: 'History', icon: 'history', exact: false },
    { path: '/settings', label: 'Settings', icon: 'settings', exact: false },
  ];
}
