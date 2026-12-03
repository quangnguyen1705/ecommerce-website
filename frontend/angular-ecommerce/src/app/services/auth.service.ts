import { Injectable } from '@angular/core';
@Injectable({ providedIn: 'root' })
export class AuthService {
  /** Begin the server-side OIDC authorization flow. */
  login(): void {
    window.location.assign('/oauth2/authorization/okta');
  }
}
