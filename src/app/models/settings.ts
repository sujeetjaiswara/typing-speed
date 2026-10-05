import { TestDuration } from './test-config';

export type ThemePreference = 'light' | 'dark' | 'system';

export interface UserSettings {
  readonly theme: ThemePreference;
  readonly showKeyboard: boolean;
  readonly defaultDuration: TestDuration;
}

export const DEFAULT_SETTINGS: UserSettings = {
  theme: 'system',
  showKeyboard: true,
  defaultDuration: 30,
};
