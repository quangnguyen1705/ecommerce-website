
import { Component, Inject } from '@angular/core';

import {
  OKTA_AUTH,
  OktaAuthStateService
} from '@okta/okta-angular';

import { OktaAuth } from '@okta/okta-auth-js';

import { Observable } from 'rxjs';
import { map, distinctUntilChanged } from 'rxjs/operators';

@Component({
  selector: 'app-login-status',
  templateUrl: './login-status.component.html',
  styleUrls: ['./login-status.component.css']
})
export class LoginStatusComponent {

  // Track the current authentication state.
  readonly isAuthenticated$: Observable<boolean>;

  // Store the customer display name as an observable.
  readonly customerName$: Observable<string>;

  signingOut = false;
  logoutError = '';

  constructor(
    private authStateService: OktaAuthStateService,

    @Inject(OKTA_AUTH)
    private oktaAuth: OktaAuth
  ) {

    // Determine whether the customer is authenticated.
    this.isAuthenticated$ =
      this.authStateService.authState$.pipe(
        map(state => state.isAuthenticated === true),
        distinctUntilChanged()
      );

    // Extract customer information from the ID token.
    this.customerName$ =
      this.authStateService.authState$.pipe(
        map(state => {

          if (!state.isAuthenticated) {
            return '';
          }

          const claims = state.idToken?.claims;

          return claims?.name
            || claims?.preferred_username
            || claims?.email
            || 'Customer';

        }),
        distinctUntilChanged()
      );
  }

  /**
   * Sign out from Okta and return to the store.
   */
  // Close the native account disclosure after navigation.
  closeMenu(event: Event): void {
    (event.currentTarget as HTMLElement).closest('details')?.removeAttribute('open');
  }

  async logout(): Promise<void> {

    if (this.signingOut) return;

    this.signingOut = true;
    this.logoutError = '';

    try {

      await this.oktaAuth.signOut({
        postLogoutRedirectUri: window.location.origin
      });

    } catch {

      this.logoutError =
        'Unable to sign out. Please try again.';

    } finally {

      this.signingOut = false;

    }
  }
}
