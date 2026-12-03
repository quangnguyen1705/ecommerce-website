import { Inject, Injectable } from '@angular/core';
import { HttpErrorResponse, HttpEvent, HttpHandler, HttpInterceptor, HttpRequest } from '@angular/common/http';
import { OKTA_AUTH } from '@okta/okta-angular';
import { OktaAuth } from '@okta/okta-auth-js';
import { defer, Observable, throwError } from 'rxjs';
import { switchMap } from 'rxjs/operators';
import { API_BASE_URL } from '../config/api-config';

/** Attach credentials only to explicitly protected FN Store endpoints. */
@Injectable()
export class AuthInterceptor implements HttpInterceptor {
  constructor(@Inject(OKTA_AUTH) private auth: OktaAuth) {}

  intercept(req: HttpRequest<unknown>, next: HttpHandler): Observable<HttpEvent<unknown>> {
    // Public catalog and third-party requests must never receive our token.
    if (!this.isProtected(req)) return next.handle(req);
    return defer(() => this.auth.isAuthenticated()).pipe(
      switchMap(authenticated => {
        const token = authenticated ? this.auth.getAccessToken() : undefined;
        if (!token) return throwError(() => new HttpErrorResponse({
          status: 401, statusText: 'Authentication required', url: req.url
        }));
        // Do not automatically retry a purchase after a server failure.
        return next.handle(req.clone({ setHeaders: { Authorization: `Bearer ${token}` } }));
      })
    );
  }

  /** Exact origin and path checks prevent token leakage to other servers. */
  private isProtected(req: HttpRequest<unknown>): boolean {
    const url = new URL(req.url, window.location.origin);
    const api = new URL(API_BASE_URL);
    if (url.origin !== api.origin) return false;
    return (req.method === 'POST' && url.pathname === api.pathname + '/checkout/purchase') ||
      (req.method === 'GET' && url.pathname === api.pathname + '/orders/me');
  }
}
