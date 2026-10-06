import { computed, DestroyRef, DOCUMENT, effect, inject, Signal, signal } from '@angular/core';
import { getState, patchState, signalStore, withComputed, withHooks, withMethods, withProps, withState } from '@ngrx/signals';
import { StorageService } from '../core/storage/storage.service';
import { DEFAULT_SETTINGS, ThemePreference, UserSettings } from '../models/settings';
import { isTestDuration, TestDuration } from '../models/test-config';

export const SETTINGS_STORAGE_KEY = 'ts.settings';

const THEMES: readonly ThemePreference[] = ['light', 'dark', 'system'];

export const SettingsStore = signalStore(
  { providedIn: 'root' },
  withState<UserSettings>(() => loadSettings(inject(StorageService))),
  withProps(() => ({
    _storage: inject(StorageService),
    _root: inject(DOCUMENT).documentElement,
    _systemDark: systemPrefersDark(),
  })),
  withComputed(({ theme, _systemDark }) => ({
    isDark: computed(() => theme() === 'dark' || (theme() === 'system' && _systemDark())),
  })),
  withMethods((store) => ({
    setTheme(theme: ThemePreference): void {
      patchState(store, { theme });
    },
    toggleTheme(): void {
      patchState(store, { theme: store.isDark() ? 'light' : 'dark' });
    },
    setShowKeyboard(showKeyboard: boolean): void {
      patchState(store, { showKeyboard });
    },
    setShowLiveWpm(showLiveWpm: boolean): void {
      patchState(store, { showLiveWpm });
    },
    setShowLiveErrors(showLiveErrors: boolean): void {
      patchState(store, { showLiveErrors });
    },
    setDefaultDuration(defaultDuration: TestDuration): void {
      patchState(store, { defaultDuration });
    },
    setReduceMotion(reduceMotion: boolean): void {
      patchState(store, { reduceMotion });
    },
    /** Restores every setting; pass a snapshot to undo a reset. */
    replaceAll(settings: UserSettings): void {
      patchState(store, settings);
    },
  })),
  withHooks({
    onInit(store) {
      effect(() => store._root.classList.toggle('dark', store.isDark()));
      effect(() => store._root.classList.toggle('reduce-motion', store.reduceMotion()));
      effect(() => store._storage.write(SETTINGS_STORAGE_KEY, getState(store)));
    },
  }),
);

function loadSettings(storage: StorageService): UserSettings {
  try {
    const saved = storage.read<Partial<UserSettings>>(SETTINGS_STORAGE_KEY);
    return {
      theme: THEMES.includes(saved?.theme as ThemePreference) ? saved!.theme! : DEFAULT_SETTINGS.theme,
      showKeyboard: booleanOr(saved?.showKeyboard, DEFAULT_SETTINGS.showKeyboard),
      showLiveWpm: booleanOr(saved?.showLiveWpm, DEFAULT_SETTINGS.showLiveWpm),
      showLiveErrors: booleanOr(saved?.showLiveErrors, DEFAULT_SETTINGS.showLiveErrors),
      defaultDuration: isTestDuration(saved?.defaultDuration)
        ? saved.defaultDuration
        : DEFAULT_SETTINGS.defaultDuration,
      reduceMotion: booleanOr(saved?.reduceMotion, DEFAULT_SETTINGS.reduceMotion),
    };
  } catch {
    return DEFAULT_SETTINGS;
  }
}

function booleanOr(value: unknown, fallback: boolean): boolean {
  return typeof value === 'boolean' ? value : fallback;
}

function systemPrefersDark(): Signal<boolean> {
  const query = inject(DOCUMENT).defaultView?.matchMedia?.('(prefers-color-scheme: dark)');
  const prefersDark = signal(query?.matches ?? false);
  if (query) {
    const listener = (event: MediaQueryListEvent) => prefersDark.set(event.matches);
    query.addEventListener('change', listener);
    inject(DestroyRef).onDestroy(() => query.removeEventListener('change', listener));
  }
  return prefersDark.asReadonly();
}
