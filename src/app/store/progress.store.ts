import { computed, inject } from '@angular/core';
import { patchState, signalStore, withComputed, withHooks, withMethods, withProps, withState } from '@ngrx/signals';
import { StorageService } from '../core/storage/storage.service';
import { isValidResult, TestResult } from '../models/test-result';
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
    /** Runs that count toward stats; abandoned or key-mashed runs are excluded. */
    validResults: computed(() => results().filter(isValidResult)),
  })),
  withComputed(({ validResults }) => ({
    bestWpm: computed(() => validResults().reduce((best, r) => Math.max(best, r.wpm), 0)),
    averageWpm: computed(() => average(validResults().map((r) => r.wpm))),
    averageAccuracy: computed(() => average(validResults().map((r) => r.accuracy))),
    /** The first run to reach the current best; a later tie isn't a new record. */
    personalBestId: computed(() => {
      let best: TestResult | null = null;
      // Newest first, so walk oldest to newest.
      for (const r of [...validResults()].reverse()) if (!best || r.wpm > best.wpm) best = r;
      return best?.id ?? null;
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
    remove(id: string): void {
      const results = store.results().filter((r) => r.id !== id);
      patchState(store, { results });
      store._storage.write(HISTORY_STORAGE_KEY, results);
    },
    /** Puts a removed result back in its chronological place (undo). */
    restore(result: TestResult): void {
      if (store.results().some((r) => r.id === result.id)) return;
      const results = [...store.results(), result].sort((a, b) => b.completedAt.localeCompare(a.completedAt));
      patchState(store, { results });
      store._storage.write(HISTORY_STORAGE_KEY, results);
    },
    /** Merges results from a backup, skipping ones already present. Returns how many were added. */
    importResults(incoming: readonly TestResult[]): number {
      const known = new Set(store.results().map((r) => r.id));
      const added = incoming.filter((r) => !known.has(r.id) && known.add(r.id));
      const results = [...store.results(), ...added]
        .sort((a, b) => b.completedAt.localeCompare(a.completedAt))
        .slice(0, MAX_RESULTS);
      patchState(store, { results, status: 'ready' });
      store._storage.write(HISTORY_STORAGE_KEY, results);
      return added.length;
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

function average(values: readonly number[]): number {
  return values.length === 0 ? 0 : values.reduce((sum, v) => sum + v, 0) / values.length;
}
