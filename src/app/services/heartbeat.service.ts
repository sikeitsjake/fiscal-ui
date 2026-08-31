import { DestroyRef, Injectable, inject, signal } from '@angular/core';
import { API_BASE_URL } from './api-config';

const HEARTBEAT_INTERVAL_MS = 60_000;
const HEARTBEAT_TIMEOUT_MS = 10_000;

export type ApiHealthStatus = 'unknown' | 'healthy' | 'unhealthy';

@Injectable({ providedIn: 'root' })
export class HeartbeatService {
  private readonly destroyRef = inject(DestroyRef);
  private readonly healthStatus = signal<ApiHealthStatus>('unknown');
  private checkInProgress = false;

  readonly status = this.healthStatus.asReadonly();

  constructor() {
    void this.check();

    const intervalId = window.setInterval(() => {
      void this.check();
    }, HEARTBEAT_INTERVAL_MS);

    this.destroyRef.onDestroy(() => window.clearInterval(intervalId));
  }

  private async check(): Promise<void> {
    if (this.checkInProgress) {
      return;
    }

    this.checkInProgress = true;
    const controller = new AbortController();
    const timeoutId = window.setTimeout(() => controller.abort(), HEARTBEAT_TIMEOUT_MS);

    try {
      const response = await fetch(`${API_BASE_URL}/heartbeat`, {
        signal: controller.signal,
      });
      this.healthStatus.set(response.ok ? 'healthy' : 'unhealthy');
    } catch {
      this.healthStatus.set('unhealthy');
    } finally {
      window.clearTimeout(timeoutId);
      this.checkInProgress = false;
    }
  }
}
