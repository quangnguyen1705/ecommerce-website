import { TestBed } from '@angular/core/testing';
import { UrlTree } from '@angular/router';
import { IdentityService } from '../services/identity.service';
import { fakeIdentity, TEST_MODULE } from '../testing/test-module';
import { OrderHistoryGuard } from './order-history.guard';

describe('OrderHistoryGuard', () => {
  function guardFor(signedIn: boolean): OrderHistoryGuard {
    TestBed.configureTestingModule({ ...TEST_MODULE, providers: [{ provide: IdentityService, useValue: fakeIdentity(signedIn) }] });
    return TestBed.inject(OrderHistoryGuard);
  }

  it('lets a signed-in shopper see their orders', async () => {
    expect(await guardFor(true).canActivate()).toBeTrue();
  });

  it('sends a signed-out shopper to sign in and back to order history', async () => {
    const result = await guardFor(false).canActivate();
    expect(result instanceof UrlTree).toBeTrue();
    expect(result.toString()).toBe('/login?returnUrl=%2Forder-history');
  });
});
