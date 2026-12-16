import { Component, OnDestroy, OnInit } from '@angular/core';
import { FormControl, Validators } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { Subscription } from 'rxjs';
import { filter, take } from 'rxjs/operators';
import { safeLoginReturnUrl } from '../../config/login-return-url';
import { IdentityService } from '../../services/identity.service';

export type AuthMode = 'signin' | 'signup';

/** ASCII-only email (no accents), same rule as checkout. */
const EMAIL_PATTERN = /^[!-?A-~]+@[!-?A-~]+\.[!-?A-~]{2,}$/;

/**
 * Sign in / Create account page (Stitch "Auth" design, theme A).
 * Passwords never touch this app: the shopper finishes on the Auth0 Universal Login page,
 * which also handles "forgot password", email verification and Google.
 */
@Component({
  selector: 'app-login',
  templateUrl: './login.component.html',
  styleUrls: ['./login.component.css']
})
export class LoginComponent implements OnInit, OnDestroy {
  readonly currentYear = new Date().getFullYear();
  readonly configured: boolean;
  readonly email = new FormControl('', { nonNullable: true, validators: [Validators.maxLength(254), Validators.pattern(EMAIL_PATTERN)] });

  mode: AuthMode = 'signin';
  redirecting = false;
  loginError = '';
  private subscriptions = new Subscription();

  constructor(private identity: IdentityService, private route: ActivatedRoute, private router: Router) {
    this.configured = identity.configured;
  }

  ngOnInit(): void {
    this.mode = this.route.snapshot.queryParamMap.get('mode') === 'signup' ? 'signup' : 'signin';
    // Already signed in: go straight to where the shopper was heading.
    this.subscriptions.add(this.identity.isAuthenticated$.pipe(filter(Boolean), take(1))
      .subscribe(() => this.router.navigateByUrl(this.getReturnUrl(), { replaceUrl: true })));
    // A failed or cancelled Auth0 callback comes back here.
    this.subscriptions.add(this.identity.error$.pipe(filter(Boolean), take(1))
      .subscribe(() => this.loginError = 'login.error'));
  }

  ngOnDestroy(): void {
    this.subscriptions.unsubscribe();
  }

  /** Checkout and order history send the shopper back; anything else goes to the catalog. */
  getReturnUrl(): string {
    return safeLoginReturnUrl(this.route.snapshot.queryParamMap.get('returnUrl'));
  }

  setMode(mode: AuthMode): void {
    this.mode = mode;
    this.loginError = '';
  }

  /** Arrow keys move between the two tabs (WAI-ARIA tabs pattern). */
  onTabKey(event: KeyboardEvent): void {
    if (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight') return;
    event.preventDefault();
    this.setMode(this.mode === 'signin' ? 'signup' : 'signin');
    (document.getElementById(`fn-auth-tab-${this.mode}`) as HTMLElement | null)?.focus();
  }

  /** Continue with email: open Auth0 on the log-in or sign-up screen. */
  async continueWithEmail(): Promise<void> {
    if (this.email.invalid) {
      this.email.markAsTouched();
      return;
    }
    await this.start({ email: this.email.value, signUp: this.mode === 'signup' });
  }

  continueWithGoogle(): Promise<void> {
    return this.start({ google: true });
  }

  private async start(options: { email?: string; signUp?: boolean; google?: boolean }): Promise<void> {
    if (!this.configured || this.redirecting) return;
    this.redirecting = true;
    this.loginError = '';
    try {
      await this.identity.signIn({ ...options, returnUrl: this.getReturnUrl() });
    } catch {
      this.redirecting = false;
      this.loginError = 'login.error';
    }
  }
}
