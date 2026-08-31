import { Injectable, signal } from '@angular/core';
import { API_BASE_URL } from './api-config';

const PERSISTED_SESSION_KEY = 'fiscal.auth.session';
const SESSION_DURATION_MS = 30 * 24 * 60 * 60 * 1000;

@Injectable({ providedIn: 'root' })
export class AuthService {
  private accessToken: string | null = null;
  private readonly authenticated = signal(false);
  readonly isAuthenticated = this.authenticated.asReadonly();

  constructor() {
    this.restoreSession();
  }

  async login(email: string, password: string, rememberMe = false): Promise<void> {
    const response = await this.request('/auth/login', email, password);
    this.storeSession(response.session, rememberMe);
  }

  async signUp(email: string, password: string, rememberMe = false): Promise<boolean> {
    const response = await this.request('/auth/signup', email, password);
    if (!response.session) {
      return false;
    }

    this.storeSession(response.session, rememberMe);
    return true;
  }

  async logout(): Promise<void> {
    const accessToken = this.accessToken;
    try {
      if (accessToken) {
        await fetch(`${API_BASE_URL}/auth/signout`, {
          method: 'POST',
          headers: { Authorization: `Bearer ${accessToken}` },
        });
      }
    } catch {
    } finally {
      this.invalidateSession();
    }
  }

  invalidateSession(): void {
    this.accessToken = null;
    this.authenticated.set(false);
    localStorage.removeItem(PERSISTED_SESSION_KEY);
  }

  getAccessToken(): string | null {
    return this.accessToken;
  }

  private async request(path: string, email: string, password: string): Promise<AuthResponse> {
    const response = await fetch(`${API_BASE_URL}${path}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, password }),
    });

    if (!response.ok) {
      const errorBody = (await response.json()) as { detail?: unknown };
      const detail = typeof errorBody.detail === 'string' ? errorBody.detail : 'Authentication failed.';
      throw new Error(detail);
    }

    return response.json() as Promise<AuthResponse>;
  }

  private storeSession(session: AuthSession | null, rememberMe: boolean): void {
    if (typeof session?.access_token !== 'string' || session.access_token.length === 0) {
      throw new Error('Supabase did not return an access token.');
    }

    this.accessToken = session.access_token;
    this.authenticated.set(true);
    localStorage.removeItem(PERSISTED_SESSION_KEY);

    if (rememberMe) {
      localStorage.setItem(
        PERSISTED_SESSION_KEY,
        JSON.stringify({ accessToken: session.access_token, expiresAt: Date.now() + SESSION_DURATION_MS }),
      );
    }
  }

  private restoreSession(): void {
    try {
      const stored = localStorage.getItem(PERSISTED_SESSION_KEY);
      if (!stored) {
        return;
      }

      const session = JSON.parse(stored) as PersistedSession;
      if (
        typeof session.accessToken !== 'string' ||
        typeof session.expiresAt !== 'number' ||
        session.expiresAt <= Date.now()
      ) {
        this.invalidateSession();
        return;
      }

      this.accessToken = session.accessToken;
      this.authenticated.set(true);
    } catch {
      this.invalidateSession();
    }
  }
}

interface AuthResponse {
  session: AuthSession | null;
}

interface AuthSession {
  access_token: string;
}

interface PersistedSession {
  accessToken: string;
  expiresAt: number;
}
