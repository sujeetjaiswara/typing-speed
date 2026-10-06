import { TestDuration } from './test-config';

export type ThemePreference = 'light' | 'dark' | 'system';

export interface UserSettings {
  readonly theme: ThemePreference;
  readonly showKeyboard: boolean;
  /** Live WPM while a test runs (PRD "Show live WPM"). */
  readonly showLiveWpm: boolean;
  /** Live accuracy and error count while a test runs (PRD "Show errors"). */
  readonly showLiveErrors: boolean;
  readonly defaultDuration: TestDuration;
}

export const DEFAULT_SETTINGS: UserSettings = {
  theme: 'system',
  showKeyboard: true,
  showLiveWpm: true,
  showLiveErrors: true,
  defaultDuration: 30,
};
