import { Inject, Injectable } from '@angular/core';
import { CanActivate, Router, UrlTree } from '@angular/router';
import { OKTA_AUTH } from '@okta/okta-angular';
import { OktaAuth } from '@okta/okta-auth-js';

/** Route guard for the private order history page; backend still enforces ownership. */
@Injectable({ providedIn: 'root' })
export class OrderHistoryGuard implements CanActivate {
  constructor(@Inject(OKTA_AUTH) private auth: OktaAuth, private router: Router) {}
  async canActivate(): Promise<boolean | UrlTree> {
    try {
      if (await this.auth.isAuthenticated()) return true;
    } catch { /* Authentication unavailable: require a new sign-in. */ }
    return this.router.createUrlTree(['/login'], { queryParams: { returnUrl: '/order-history' } });
  }
}
