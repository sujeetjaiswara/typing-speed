import { DOCUMENT, inject, Service } from '@angular/core';

/**
 * JSON wrapper over localStorage. Writes never throw (private mode, quota);
 * `read` throws only on corrupt data so callers can surface an error state.
 */
@Service()
export class StorageService {
  private readonly storage = resolveStorage(inject(DOCUMENT).defaultView);

  read<T>(key: string): T | null {
    const raw = this.storage?.getItem(key);
    if (raw == null) return null;
    return JSON.parse(raw) as T;
  }

  write(key: string, value: unknown): void {
    try {
      this.storage?.setItem(key, JSON.stringify(value));
    } catch {
      // Storage full or blocked: the app keeps working with in-memory state.
    }
  }

  remove(key: string): void {
    try {
      this.storage?.removeItem(key);
    } catch {
      // Ignore blocked storage.
    }
  }
}

function resolveStorage(view: Window | null): Storage | null {
  try {
    return view?.localStorage ?? null;
  } catch {
    return null;
  }
}
