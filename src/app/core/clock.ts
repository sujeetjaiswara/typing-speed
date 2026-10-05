import { DOCUMENT, inject, Service } from '@angular/core';

/** Monotonic clock and id source, injectable so tests can control time. */
@Service()
export class Clock {
  private readonly window = inject(DOCUMENT).defaultView;

  now(): number {
    return this.window?.performance.now() ?? 0;
  }

  isoTimestamp(): string {
    return new Date().toISOString();
  }

  randomId(): string {
    return this.window?.crypto.randomUUID?.() ?? `${Date.now()}-${Math.random().toString(36).slice(2)}`;
  }
}
