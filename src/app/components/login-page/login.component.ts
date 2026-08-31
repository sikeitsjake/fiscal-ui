import { Component, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { AuthService } from '../../services/auth.service';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [FormsModule],
  templateUrl: './login.component.html',
  styleUrl: './login.component.css',
})
export class LoginComponent {
  private readonly auth = inject(AuthService);
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);

  username = '';
  password = '';
  rememberMe = false;
  readonly isSignUp = signal(false);
  readonly showPassword = signal(false);
  readonly submitted = signal(false);
  readonly invalidCredentials = signal(false);
  readonly message = signal('');
  readonly loading = signal(false);

  togglePassword(): void {
    this.showPassword.update((visible) => !visible);
  }

  toggleMode(): void {
    this.isSignUp.update((signUp) => !signUp);
    this.submitted.set(false);
    this.invalidCredentials.set(false);
    this.message.set('');
  }

  async login(): Promise<void> {
    this.submitted.set(true);
    this.invalidCredentials.set(false);
    this.message.set('');

    if (!this.username.trim() || !this.password) {
      return;
    }

    if (this.password.length < 6) {
      this.invalidCredentials.set(true);
      this.message.set('Password must be at least 6 characters.');
      return;
    }

    this.loading.set(true);
    try {
      const signedIn = this.isSignUp()
        ? await this.auth.signUp(this.username.trim(), this.password, this.rememberMe)
        : (await this.auth.login(this.username.trim(), this.password, this.rememberMe), true);

      if (!signedIn) {
        this.message.set('Account created, but no session was returned. Please sign in.');
        return;
      }

      const returnUrl = this.route.snapshot.queryParamMap.get('returnUrl');
      await this.router.navigateByUrl(this.isSafeReturnUrl(returnUrl) ? returnUrl! : '/');
    } catch (error) {
      this.invalidCredentials.set(true);
      this.message.set(error instanceof Error ? error.message : 'Authentication failed.');
    } finally {
      this.loading.set(false);
    }
  }

  private isSafeReturnUrl(url: string | null): url is string {
    return !!url && url.startsWith('/') && !url.startsWith('//');
  }
}
