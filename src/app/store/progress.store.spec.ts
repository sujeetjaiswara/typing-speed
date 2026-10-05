import { TestBed } from '@angular/core/testing';
import { TestResult } from '../models/test-result';
import { HISTORY_STORAGE_KEY, ProgressStore } from './progress.store';

const result = (id: string, wpm: number): TestResult => ({
  id,
  duration: 30,
  wpm,
  rawWpm: wpm,
  accuracy: 100,
  correctCharacters: 100,
  incorrectCharacters: 0,
  backspaces: 0,
  peakWpm: wpm,
  consistency: 90,
  textType: 'words',
  difficulty: 'easy',
  completedAt: '2026-01-01T00:00:00.000Z',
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
});
