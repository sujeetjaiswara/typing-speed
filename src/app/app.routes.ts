import { Routes } from '@angular/router';

export const routes: Routes = [
  {
    path: '',
    title: 'TypingSpeed — Typing speed test',
    loadComponent: () => import('./features/home/home.page').then((m) => m.HomePage),
  },
  {
    path: 'test',
    title: 'Typing test · TypingSpeed',
    loadComponent: () => import('./features/typing-test/typing-test.page').then((m) => m.TypingTestPage),
  },
  {
    path: 'results/:id',
    title: 'Results · TypingSpeed',
    loadComponent: () => import('./features/results/results.page').then((m) => m.ResultsPage),
  },
  {
    path: 'history',
    title: 'History · TypingSpeed',
    loadComponent: () => import('./features/history/history.page').then((m) => m.HistoryPage),
  },
  {
    path: 'settings',
    title: 'Settings · TypingSpeed',
    loadComponent: () => import('./features/settings/settings.page').then((m) => m.SettingsPage),
  },
  {
    path: '**',
    title: 'Page not found · TypingSpeed',
    loadComponent: () => import('./features/not-found/not-found.page').then((m) => m.NotFoundPage),
  },
];
