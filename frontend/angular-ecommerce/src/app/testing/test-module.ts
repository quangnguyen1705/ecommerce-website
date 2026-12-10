import { NO_ERRORS_SCHEMA } from '@angular/core';
import { HttpClientTestingModule } from '@angular/common/http/testing';
import { ReactiveFormsModule } from '@angular/forms';
import { RouterTestingModule } from '@angular/router/testing';
import { OKTA_AUTH, OktaAuthStateService } from '@okta/okta-angular';
import { BehaviorSubject } from 'rxjs';
import { I18nModule } from '../i18n/i18n.module';

/** Signed-out Okta stand-in so components can be created without a network call. */
export const fakeOktaAuth = {
  isAuthenticated: () => Promise.resolve(false),
  getAccessToken: () => undefined,
  getUser: () => Promise.resolve({}),
  getOriginalUri: () => undefined,
  setOriginalUri: () => undefined,
  removeOriginalUri: () => undefined,
  transactionManager: { clear: () => undefined },
  signOut: () => Promise.resolve(),
  signInWithRedirect: () => Promise.resolve(),
  handleLoginRedirect: () => Promise.resolve(),
  token: { getUserInfo: () => Promise.resolve({}) },
  tokenManager: { getTokens: () => Promise.resolve({}), setTokens: () => undefined },
  authStateManager: { getAuthState: () => ({ isAuthenticated: false }), subscribe: () => undefined, unsubscribe: () => undefined }
};

/** Shared TestBed setup: HTTP and router fakes, reactive forms, the i18n pipes and a signed-out Okta. */
export const TEST_MODULE = {
  imports: [HttpClientTestingModule, RouterTestingModule, ReactiveFormsModule, I18nModule],
  providers: [
    { provide: OKTA_AUTH, useValue: fakeOktaAuth },
    { provide: OktaAuthStateService, useValue: { authState$: new BehaviorSubject({ isAuthenticated: false }) } }
  ],
  // Child components are covered by their own specs.
  schemas: [NO_ERRORS_SCHEMA]
};
