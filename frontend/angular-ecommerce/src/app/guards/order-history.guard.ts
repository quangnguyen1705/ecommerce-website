import { Injectable } from '@angular/core';
import { CanActivate, Router, UrlTree } from '@angular/router';
import { IdentityService } from '../services/identity.service';

/** Route guard for the private order history page; backend still enforces ownership. */
@Injectable({ providedIn: 'root' })
export class OrderHistoryGuard implements CanActivate {
  constructor(private identity: IdentityService, private router: Router) {}
  async canActivate(): Promise<boolean | UrlTree> {
    try {
      if (await this.identity.isAuthenticated()) return true;
    } catch { /* Authentication unavailable: require a new sign-in. */ }
    return this.router.createUrlTree(['/login'], { queryParams: { returnUrl: '/order-history' } });
  }
}
