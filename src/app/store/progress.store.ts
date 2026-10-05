import { computed, inject } from '@angular/core';
import { patchState, signalStore, withComputed, withHooks, withMethods, withProps, withState } from '@ngrx/signals';
import { StorageService } from '../core/storage/storage.service';
import { TestResult } from '../models/test-result';
import { LoadStatus } from '../models/typing';

export const HISTORY_STORAGE_KEY = 'ts.history';
const MAX_RESULTS = 100;

interface ProgressState {
  /** Newest first. */
  readonly results: readonly TestResult[];
  readonly status: LoadStatus;
}

export const ProgressStore = signalStore(
  { providedIn: 'root' },
  withState<ProgressState>({ results: [], status: 'loading' }),
  withProps(() => ({ _storage: inject(StorageService) })),
  withComputed(({ results }) => ({
    latest: computed(() => results()[0] ?? null),
    bestWpm: computed(() => results().reduce((best, r) => Math.max(best, r.wpm), 0)),
    averageWpm: computed(() => {
      const list = results();
      return list.length === 0 ? 0 : list.reduce((sum, r) => sum + r.wpm, 0) / list.length;
    }),
  })),
  withMethods((store) => ({
    load(): void {
      patchState(store, { status: 'loading' });
      try {
        const saved = store._storage.read<TestResult[]>(HISTORY_STORAGE_KEY) ?? [];
        if (!Array.isArray(saved)) throw new Error('History is corrupt');
        patchState(store, { results: saved, status: 'ready' });
      } catch {
        patchState(store, { results: [], status: 'error' });
      }
    },
    add(result: TestResult): void {
      const results = [result, ...store.results()].slice(0, MAX_RESULTS);
      patchState(store, { results, status: 'ready' });
      store._storage.write(HISTORY_STORAGE_KEY, results);
    },
    clear(): void {
      patchState(store, { results: [], status: 'ready' });
      store._storage.remove(HISTORY_STORAGE_KEY);
    },
    byId(id: string): TestResult | null {
      return store.results().find((r) => r.id === id) ?? null;
    },
  })),
  withHooks({ onInit: (store) => store.load() }),
);
