import { Component } from '@angular/core';
import { Router } from '@angular/router';
import { IdentityService } from '../../services/identity.service';

/**
 * Landing route for Auth0 (/login/callback). Injecting IdentityService starts the SDK,
 * which exchanges the code and then opens the saved return route (or /login on error).
 */
@Component({
  selector: 'app-login-callback',
  template: `<p class="fn-callback" role="status">{{ 'login.callback' | t }}</p>`,
  styles: [`.fn-callback { display:flex; align-items:center; justify-content:center; min-height:60vh; margin:0; color:var(--fn-color-text-muted); font-family:var(--fn-font-body); }`]
})
export class LoginCallbackComponent {
  constructor(identity: IdentityService, router: Router) {
    // Without Auth0 there is nothing to finish: the login page explains why.
    if (!identity.configured) router.navigateByUrl('/login', { replaceUrl: true });
  }
}
