import { Component } from '@angular/core';
import { Observable } from 'rxjs';
import { distinctUntilChanged, map } from 'rxjs/operators';
import { IdentityService } from '../../services/identity.service';

@Component({
  selector: 'app-login-status',
  templateUrl: './login-status.component.html',
  styleUrls: ['./login-status.component.css']
})
export class LoginStatusComponent {
  /** Whether the shopper is signed in. */
  readonly isAuthenticated$: Observable<boolean>;
  /** Display name from the Auth0 profile (name, nickname or email). */
  readonly customerName$: Observable<string>;

  signingOut = false;
  logoutError = '';

  constructor(private identity: IdentityService) {
    this.isAuthenticated$ = identity.isAuthenticated$.pipe(distinctUntilChanged());
    this.customerName$ = identity.profile$.pipe(map(profile => profile?.name || ''), distinctUntilChanged());
  }

  /** Close the native account disclosure after navigation. */
  closeMenu(event: Event): void {
    (event.currentTarget as HTMLElement).closest('details')?.removeAttribute('open');
  }

  /** Sign out of Auth0 and return to the store. */
  async logout(): Promise<void> {
    if (this.signingOut) return;
    this.signingOut = true;
    this.logoutError = '';
    try {
      await this.identity.signOut();
    } catch {
      this.logoutError = 'account.logoutError';
    } finally {
      this.signingOut = false;
    }
  }
}
