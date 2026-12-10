import { AfterViewInit, Component, Inject, OnDestroy, NgZone } from '@angular/core';

import { Router,ActivatedRoute } from '@angular/router';

import { OKTA_AUTH } from '@okta/okta-angular';
import { OktaAuth, Tokens } from '@okta/okta-auth-js';
import OktaSignIn from '@okta/okta-signin-widget';
import config from '../../config/my-app-config';
import { activeLanguage } from '../../i18n/translate';

@Component({
  selector: 'app-login',
  templateUrl: './login.component.html',
  styleUrls: ['./login.component.css']
})
export class LoginComponent implements AfterViewInit, OnDestroy {
   // ==========================================
  // 1. COMPONENT PROPERTIES
  // ==========================================

  readonly currentYear = new Date().getFullYear();
  loginError = '';
  loading = true;
  private widget: any;
  private destroyed = false;
   // ==========================================
  // 2. DEPENDENCY INJECTION
  // ==========================================
  constructor(@Inject(OKTA_AUTH) private auth: OktaAuth,
              private zone: NgZone,
              private router: Router,
              private route: ActivatedRoute
            ) {}

   // ==========================================
  // 3. DETERMINE RETURN DESTINATION
  // ==========================================

  /**
   * Determine where the customer should return
   * after successful authentication.
   *
   * Checkout login  -> /checkout
   * Header login    -> /products
   *
   * Only allow trusted internal routes.
   */
  private getReturnUrl(): string {

      const returnUrl =
          this.route.snapshot.queryParamMap.get('returnUrl');

      const originalUri = this.auth.getOriginalUri();

      // Return to checkout when login starts from checkout.
      if (
          returnUrl === '/checkout' ||
          originalUri === '/checkout' ||
          originalUri === window.location.origin + '/checkout'
      ) {
          return '/checkout';
      }

      // Default destination for normal login.
      return '/products';
  }


/**
   * Clear stale authentication transaction data
   * before starting a fresh login.
   *
   * Do not clear an existing OTP, MFA or
   * OAuth callback transaction.
   */
  private prepareAuthenticationTransaction(
    params: URLSearchParams,
    returnUrl: string
  ): void {

    const isResumingTransaction =

      params.has('state') ||

      params.has('otp') ||

      params.has('interaction_code') ||

      params.has('code') ||

      params.has('error');

    // Clear old transaction metadata only
    // when starting a new authentication flow.
    if (!isResumingTransaction) {

      this.auth.transactionManager.clear();

      // Remove any stale application destination.
      this.auth.removeOriginalUri();

      // Preserve the intended return destination.
      this.auth.setOriginalUri(returnUrl);

    }

  }


  // ==========================================
  // 5. ANGULAR LIFECYCLE
  // ==========================================

  /**
   * Initialize the Okta Sign-In Widget after
   * the Angular component view is rendered.
   */
  async ngAfterViewInit(): Promise<void> {

    this.loading = true;
    this.loginError = '';

    try {

      // Determine the requested application route.
      const returnUrl = this.getReturnUrl();

      // Read Okta authentication parameters.
      const params = new URLSearchParams(
        window.location.search
      );

      // Prepare a new or existing transaction.
      this.prepareAuthenticationTransaction(
        params,
        returnUrl
      );

      // Initialize the embedded widget.
      this.initializeWidget(params);

      // Register widget event listeners.
      this.registerWidgetEvents();

      // Authenticate and receive Okta tokens.
      const tokens = await this.authenticate();

      // Stop if the user has already left this page.
      if (this.destroyed) {

        return;

      }

      // Complete the authentication process.
      await this.handleLoginSuccess(
        tokens,
        returnUrl
      );

    } catch (error: unknown) {

      this.handleLoginError(error);

    }

  }


  // ==========================================
  // 6. INITIALIZE OKTA WIDGET
  // ==========================================

  /**
   * Create the embedded Okta Sign-In Widget
   * using the existing shared OktaAuth instance.
   */
  private initializeWidget(
    params: URLSearchParams
  ): void {

    this.widget = new OktaSignIn({

      // Okta organization URL.
      baseUrl: new URL(
        config.oidc.issuer
      ).origin,

      // Custom authorization server.
      issuer: config.oidc.issuer,

      // Application client identifier.
      clientId: config.oidc.clientId,

      // Registered authentication callback.
      redirectUri: config.oidc.redirectUri,

      // FN Store branding.
      logo: 'assets/images/logo/fn-store-logo.png',

      logoText: 'FN Store',

      // Show the widget in the shopper's language (falls back to English).
      language: activeLanguage().okta,

      // Reuse the shared authentication client.
      authClient: this.auth,

      // Enable Okta Identity Engine.
      useInteractionCodeFlow: true,

      // Support OTP-based authentication flows.
      ...(params.get('otp')
        ? { otp: params.get('otp')! }
        : {}),

      // Support existing authentication transactions.
      ...(params.get('state')
        ? { state: params.get('state')! }
        : {})

    });

  }


  // ==========================================
  // 7. WIDGET EVENT MANAGEMENT
  // ==========================================

  /**
   * Update Angular UI after Okta renders
   * its authentication interface.
   */
  private registerWidgetEvents(): void {

    this.widget?.on('afterRender', () => {

      if (this.destroyed) {

        return;

      }

      this.zone.run(() => {

        this.loading = false;

      });

    });

  }


  // ==========================================
  // 8. AUTHENTICATE CUSTOMER
  // ==========================================

  /**
   * Render the login interface and wait
   * for successful customer authentication.
   */
  private async authenticate(): Promise<Tokens> {

    if (!this.widget) {

      throw new Error(
        'Okta Sign-In Widget is not initialized.'
      );

    }

    return await this.widget.showSignInToGetTokens({

      el: '#okta-sign-in-widget',

      scopes: config.oidc.scopes

    });

  }


  // ==========================================
  // 9. SUCCESSFUL AUTHENTICATION
  // ==========================================

  /**
   * Process authentication tokens using
   * the official Okta SDK.
   *
   * Navigation is handled by restoreOriginalUri
   * configured in app.module.ts.
   */
  private async handleLoginSuccess(
    tokens: Tokens,
    returnUrl: string
  ): Promise<void> {

    // Validate the required authentication tokens.
    if (!tokens.idToken || !tokens.accessToken) {

      throw new Error(
        'Required authentication tokens are missing.'
      );

    }

    // Log successful token retrieval without
    // exposing sensitive token contents.
    console.info(
      '[FN Store] Authentication tokens received.'
    );

    console.info(
      '[FN Store] Return destination:',
      returnUrl
    );

    // Remove the authentication widget.
    this.removeWidget();

    // Let Okta store the tokens and update
    // the application's authentication state.
    await this.zone.run(() =>

      this.auth.handleLoginRedirect(
        tokens,
        returnUrl
      )

    );

    // Do not automatically submit a purchase.
    // The customer must review checkout and
    // click Place your order again.

  }


  // ==========================================
  // 10. AUTHENTICATION ERROR HANDLING
  // ==========================================

  /**
   * Handle authentication failures without
   * exposing credentials or token contents.
   */
  private handleLoginError(
    error: unknown
  ): void {

    if (this.destroyed) {

      return;

    }

    // Log only non-sensitive error information.
    console.error(

      '[FN Store] Authentication failed:',

      error instanceof Error
        ? error.name
        : 'Unknown authentication error'

    );

    this.zone.run(() => {

      this.loading = false;

      this.loginError = 'login.error';

    });

  }


  // ==========================================
  // 11. WIDGET CLEANUP
  // ==========================================

  /**
   * Remove the widget and release its
   * DOM references and event listeners.
   */
  private removeWidget(): void {

    this.widget?.remove();

    this.widget = undefined;

  }

  /** Release SDK DOM and listeners when leaving the route. */
  ngOnDestroy(): void {
    this.destroyed = true;
    this.widget?.remove();
  }
}
