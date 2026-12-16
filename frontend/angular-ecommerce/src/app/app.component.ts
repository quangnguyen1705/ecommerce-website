import { Component } from '@angular/core';
import { Router, NavigationEnd } from '@angular/router';

import { Observable } from 'rxjs';
import {
  filter,
  map,
  startWith,
  distinctUntilChanged
} from 'rxjs/operators';

@Component({
  selector: 'app-root',
  templateUrl: './app.component.html',
  styleUrls: ['./app.component.css']
})
export class AppComponent {

  title = 'FN Store';

  // Identify whether the current route is an authentication page.
  readonly isAuthPage$: Observable<boolean>;

  // Checkout uses a minimal header so the shopper can focus on finishing the order.
  readonly isCheckoutPage$: Observable<boolean>;

  constructor(private router: Router) {

    this.isAuthPage$ = this.router.events.pipe(

      // Detect successful route navigation.
      filter(event => event instanceof NavigationEnd),

      // Check the initial route when the application starts.
      startWith(null),

      // Determine which layout should be displayed.
      map(() => this.isAuthenticationPage()),

      // Avoid unnecessary layout updates.
      distinctUntilChanged()

    );

    this.isCheckoutPage$ = this.router.events.pipe(
      filter(event => event instanceof NavigationEnd),
      startWith(null),
      map(() => this.router.url.split(/[?#]/)[0] === '/checkout'),
      distinctUntilChanged()
    );
  }

  /**
   * Check whether the current URL requires
   * a standalone authentication layout.
   */
  private isAuthenticationPage(): boolean {

    const url = this.router.url.split(/[?#]/)[0];

    const authRoutes = [
      '/login',
      '/login/callback',
      '/register',
      '/forgot-password',
      '/reset-password'
    ];

    return authRoutes.includes(url);
  }
}
