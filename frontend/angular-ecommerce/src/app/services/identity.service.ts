import { Injectable, Injector } from '@angular/core';
import { AuthService } from '@auth0/auth0-angular';
import { firstValueFrom, Observable, of } from 'rxjs';
import { map } from 'rxjs/operators';
import { isAuthConfigured } from '../config/auth-config';
import { safeLoginReturnUrl } from '../config/login-return-url';
import { activeLanguage } from '../i18n/translate';

/** How the shopper wants to sign in on the Auth0 page. */
export interface SignInOptions {
  /** Internal route to open afterwards. Unknown values fall back to /products. */
  returnUrl?: string | null;
  /** Open the "Sign up" screen instead of "Log in". */
  signUp?: boolean;
  /** Pre-fill the email field on the Auth0 page. */
  email?: string;
  /** Skip the Auth0 page and go straight to Google. */
  google?: boolean;
}

/** The parts of the signed-in profile the store shows. */
export interface ShopperProfile {
  name: string;
  email: string;
}

/**
 * The store's single entry point for sign-in state. It wraps the Auth0 SDK so that
 * components, the guard and the interceptor do not depend on the identity provider,
 * and it keeps the SDK switched off until Auth0 is configured.
 */
@Injectable({ providedIn: 'root' })
export class IdentityService {
  readonly configured = isAuthConfigured();
  /** Created only when configured: creating it starts the SDK (session check, callback). */
  private readonly auth0?: AuthService;

  readonly isAuthenticated$: Observable<boolean>;
  readonly profile$: Observable<ShopperProfile | null>;
  /** Last sign-in error from Auth0 (for example a cancelled consent), if any. */
  readonly error$: Observable<Error | null>;

  constructor(injector: Injector) {
    if (this.configured) this.auth0 = injector.get(AuthService);
    this.isAuthenticated$ = this.auth0 ? this.auth0.isAuthenticated$ : of(false);
    this.profile$ = this.auth0
      ? this.auth0.user$.pipe(map(user => user ? {
          name: user.name && user.name !== user.email ? user.name : (user.nickname || user.email || ''),
          email: user.email || ''
        } : null))
      : of(null);
    this.error$ = this.auth0 ? this.auth0.error$ : of(null);
  }

  /** Resolves once the SDK has finished loading. */
  isAuthenticated(): Promise<boolean> {
    return firstValueFrom(this.isAuthenticated$);
  }

  /** Leave for the Auth0 page. Resolves false when sign-in is not configured. */
  async signIn(options: SignInOptions = {}): Promise<boolean> {
    if (!this.auth0) return false;
    const email = options.email?.trim();
    await firstValueFrom(this.auth0.loginWithRedirect({
      appState: { target: safeLoginReturnUrl(options.returnUrl) },
      authorizationParams: {
        ui_locales: activeLanguage().authLocale,
        ...(options.signUp ? { screen_hint: 'signup' } : {}),
        ...(email ? { login_hint: email } : {}),
        ...(options.google ? { connection: 'google-oauth2' } : {})
      }
    }));
    return true;
  }

  /** Access token for the store API, or null when the shopper is signed out. */
  async accessToken(): Promise<string | null> {
    if (!this.auth0 || !(await this.isAuthenticated())) return null;
    try {
      return (await firstValueFrom(this.auth0.getAccessTokenSilently())) || null;
    } catch {
      return null;
    }
  }

  /** End the Auth0 session and come back to the store home page. */
  async signOut(): Promise<void> {
    if (!this.auth0) return;
    await firstValueFrom(this.auth0.logout({ logoutParams: { returnTo: window.location.origin } }), { defaultValue: undefined });
  }
}
