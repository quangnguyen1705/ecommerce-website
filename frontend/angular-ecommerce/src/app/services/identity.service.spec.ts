import { TestBed } from '@angular/core/testing';
import { firstValueFrom } from 'rxjs';
import { environment } from '../../environments/environment';
import { IdentityService } from './identity.service';

/** The repository ships without Auth0 settings, so the store must work signed out. */
describe('IdentityService without Auth0 settings', () => {
  let service: IdentityService;

  beforeEach(() => {
    expect(environment.auth.domain).toBe('');
    service = TestBed.inject(IdentityService);
  });

  it('reports sign-in as not configured and the shopper as signed out', async () => {
    expect(service.configured).toBeFalse();
    expect(await service.isAuthenticated()).toBeFalse();
    expect(await firstValueFrom(service.profile$)).toBeNull();
  });

  it('never leaves the store or hands out a token', async () => {
    expect(await service.signIn({ signUp: true })).toBeFalse();
    expect(await service.accessToken()).toBeNull();
    await expectAsync(service.signOut()).toBeResolved();
  });
});
