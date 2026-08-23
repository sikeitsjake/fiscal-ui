import { Injectable, signal } from '@angular/core';
import { API_BASE_URL } from './api-config';

@Injectable({ providedIn: 'root' })
export class AuthService {
  private accessToken: string | null = null;
  private readonly authenticated = signal(false);
  readonly isAuthenticated = this.authenticated.asReadonly();

  async login(email: string, password: string): Promise<void> {
    const response = await this.request('/auth/login', email, password);
    this.storeSession(response.session);
  }

  async signUp(email: string, password: string): Promise<boolean> {
    const response = await this.request('/auth/signup', email, password);
    if (!response.session) {
      return false;
    }

    this.storeSession(response.session);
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
      this.accessToken = null;
      this.authenticated.set(false);
    }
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
      throw new Error('Authentication failed.');
    }

    return response.json() as Promise<AuthResponse>;
  }

  private storeSession(session: AuthSession | null): void {
    if (typeof session?.access_token !== 'string' || session.access_token.length === 0) {
      throw new Error('Supabase did not return an access token.');
    }

    this.accessToken = session.access_token;
    this.authenticated.set(true);
  }
}

interface AuthResponse {
  session: AuthSession | null;
}

interface AuthSession {
  access_token: string;
}
