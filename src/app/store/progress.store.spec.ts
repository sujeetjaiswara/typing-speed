import { TestBed } from '@angular/core/testing';
import { TestResult } from '../models/test-result';
import { HISTORY_STORAGE_KEY, ProgressStore } from './progress.store';

const result = (id: string, wpm: number, accuracy = 100, completedAt = '2026-01-01T00:00:00.000Z'): TestResult => ({
  id,
  duration: 30,
  wpm,
  rawWpm: wpm,
  accuracy,
  correctCharacters: 100,
  incorrectCharacters: 0,
  backspaces: 0,
  peakWpm: wpm,
  consistency: 90,
  textType: 'words',
  difficulty: 'easy',
  completedAt,
});

describe('ProgressStore', () => {
  beforeEach(() => localStorage.clear());

  it('loads an empty history', () => {
    const store = TestBed.inject(ProgressStore);
    expect(store.status()).toBe('ready');
    expect(store.latest()).toBeNull();
  });

  it('adds results newest first and persists them', () => {
    const store = TestBed.inject(ProgressStore);
    store.add(result('a', 40));
    store.add(result('b', 60));
    expect(store.latest()?.id).toBe('b');
    expect(store.bestWpm()).toBe(60);
    expect(store.averageWpm()).toBe(50);
    expect(store.byId('a')?.wpm).toBe(40);
    expect(JSON.parse(localStorage.getItem(HISTORY_STORAGE_KEY)!)).toHaveLength(2);
  });

  it('reports an error for corrupt storage', () => {
    localStorage.setItem(HISTORY_STORAGE_KEY, '{not json');
    const store = TestBed.inject(ProgressStore);
    expect(store.status()).toBe('error');
  });

  it('clears history', () => {
    const store = TestBed.inject(ProgressStore);
    store.add(result('a', 40));
    store.clear();
    expect(store.results()).toEqual([]);
    expect(localStorage.getItem(HISTORY_STORAGE_KEY)).toBeNull();
  });

  it('keeps low-accuracy runs out of stats', () => {
    const store = TestBed.inject(ProgressStore);
    store.add(result('good', 40, 95));
    store.add(result('mash', 90, 10));
    expect(store.results()).toHaveLength(2);
    expect(store.bestWpm()).toBe(40);
    expect(store.averageWpm()).toBe(40);
    expect(store.averageAccuracy()).toBe(95);
    expect(store.personalBestId()).toBe('good');
  });

  it('gives the personal best to the first run that reached it', () => {
    const store = TestBed.inject(ProgressStore);
    store.add(result('first', 50));
    store.add(result('tie', 50));
    expect(store.personalBestId()).toBe('first');
  });

  it('removes a result and restores it in date order', () => {
    const store = TestBed.inject(ProgressStore);
    store.add(result('a', 40, 100, '2026-01-01T00:00:00.000Z'));
    store.add(result('b', 50, 100, '2026-01-02T00:00:00.000Z'));
    store.add(result('c', 60, 100, '2026-01-03T00:00:00.000Z'));
    const removed = store.byId('b')!;
    store.remove('b');
    expect(store.results().map((r) => r.id)).toEqual(['c', 'a']);
    store.restore(removed);
    expect(store.results().map((r) => r.id)).toEqual(['c', 'b', 'a']);
    expect(JSON.parse(localStorage.getItem(HISTORY_STORAGE_KEY)!)).toHaveLength(3);
  });

  it('imports a backup, skipping results it already has', () => {
    const store = TestBed.inject(ProgressStore);
    store.add(result('a', 40, 100, '2026-01-02T00:00:00.000Z'));
    const added = store.importResults([
      result('a', 40, 100, '2026-01-02T00:00:00.000Z'),
      result('old', 30, 100, '2026-01-01T00:00:00.000Z'),
      result('old', 30, 100, '2026-01-01T00:00:00.000Z'),
    ]);
    expect(added).toBe(1);
    expect(store.results().map((r) => r.id)).toEqual(['a', 'old']);
  });
});
