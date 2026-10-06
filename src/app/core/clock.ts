import { DOCUMENT, inject, Service } from '@angular/core';

/** Monotonic clock and id source, injectable so tests can control time. */
@Service()
export class Clock {
  private readonly window = inject(DOCUMENT).defaultView;

  now(): number {
    return this.window?.performance.now() ?? 0;
  }

  /** Wall-clock time in epoch milliseconds, for calendar logic such as "today". */
  epochMs(): number {
    return Date.now();
  }

  isoTimestamp(): string {
    return new Date().toISOString();
  }

  randomId(): string {
    return this.window?.crypto.randomUUID?.() ?? `${Date.now()}-${Math.random().toString(36).slice(2)}`;
  }
}
