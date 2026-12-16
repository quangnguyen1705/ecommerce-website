import { AuthConfig } from '@auth0/auth0-angular';
import { environment } from '../../environments/environment';

/** Callback path registered in the Auth0 application ("Allowed Callback URLs"). */
export const AUTH_CALLBACK_PATH = '/login/callback';

/** True once the Auth0 domain and client id are filled in. */
export function isAuthConfigured(): boolean {
  return !!environment.auth.domain.trim() && !!environment.auth.clientId.trim();
}

/** Auth0 SDK settings. The SDK only starts when sign-in is configured (see IdentityService). */
export function auth0Config(): AuthConfig {
  const { domain, clientId, audience } = environment.auth;
  return {
    domain: domain.trim() || 'not-configured.invalid',
    clientId: clientId.trim() || 'not-configured',
    authorizationParams: {
      redirect_uri: window.location.origin + AUTH_CALLBACK_PATH,
      // The API checks this audience and the openid scope.
      ...(audience.trim() ? { audience: audience.trim() } : {}),
      scope: 'openid profile email'
    },
    // Rotating refresh tokens keep shoppers signed in across reloads without third-party cookies.
    useRefreshTokens: true,
    cacheLocation: 'localstorage',
    // Failed callbacks land on the sign-in page, which shows an error.
    errorPath: '/login'
  };
}
