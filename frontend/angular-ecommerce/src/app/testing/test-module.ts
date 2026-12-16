import { NO_ERRORS_SCHEMA } from '@angular/core';
import { HttpClientTestingModule } from '@angular/common/http/testing';
import { ReactiveFormsModule } from '@angular/forms';
import { RouterTestingModule } from '@angular/router/testing';
import { BehaviorSubject, of } from 'rxjs';
import { I18nModule } from '../i18n/i18n.module';
import { IdentityService, ShopperProfile } from '../services/identity.service';

/** Signed-out identity stand-in so components can be created without Auth0 or a network call. */
export function fakeIdentity(signedIn = false, configured = true) {
  const isAuthenticated$ = new BehaviorSubject(signedIn);
  const profile$ = new BehaviorSubject<ShopperProfile | null>(signedIn ? { name: 'Demo Customer', email: 'customer@example.com' } : null);
  return {
    configured,
    isAuthenticated$,
    profile$,
    error$: of(null),
    isAuthenticated: () => Promise.resolve(isAuthenticated$.value),
    signIn: jasmine.createSpy('signIn').and.returnValue(Promise.resolve(configured)),
    accessToken: () => Promise.resolve(isAuthenticated$.value ? 'test-token' : null),
    signOut: jasmine.createSpy('signOut').and.returnValue(Promise.resolve())
  };
}

/** Shared TestBed setup: HTTP and router fakes, reactive forms, the i18n pipes and a signed-out shopper. */
export const TEST_MODULE = {
  imports: [HttpClientTestingModule, RouterTestingModule, ReactiveFormsModule, I18nModule],
  providers: [
    { provide: IdentityService, useFactory: () => fakeIdentity() }
  ],
  // Child components are covered by their own specs.
  schemas: [NO_ERRORS_SCHEMA]
};
