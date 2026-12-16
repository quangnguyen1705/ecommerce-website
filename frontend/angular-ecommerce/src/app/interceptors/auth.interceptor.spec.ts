import { HttpClient, HTTP_INTERCEPTORS } from '@angular/common/http';
import { HttpTestingController } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { API_BASE_URL } from '../config/api-config';
import { IdentityService } from '../services/identity.service';
import { fakeIdentity, TEST_MODULE } from '../testing/test-module';
import { AuthInterceptor } from './auth.interceptor';

describe('AuthInterceptor', () => {
  let http: HttpClient;
  let backend: HttpTestingController;

  function setUp(signedIn: boolean): void {
    TestBed.configureTestingModule({
      ...TEST_MODULE,
      providers: [
        { provide: IdentityService, useValue: fakeIdentity(signedIn) },
        { provide: HTTP_INTERCEPTORS, useClass: AuthInterceptor, multi: true }
      ]
    });
    http = TestBed.inject(HttpClient);
    backend = TestBed.inject(HttpTestingController);
  }

  afterEach(() => backend.verify());

  it('adds the access token to the order history request', async () => {
    setUp(true);
    http.get(`${API_BASE_URL}/orders/me`).subscribe();
    await Promise.resolve();
    const req = backend.expectOne(`${API_BASE_URL}/orders/me`);
    expect(req.request.headers.get('Authorization')).toBe('Bearer test-token');
    req.flush([]);
  });

  it('never sends the token to public endpoints', () => {
    setUp(true);
    http.get(`${API_BASE_URL}/products`).subscribe();
    const req = backend.expectOne(`${API_BASE_URL}/products`);
    expect(req.request.headers.has('Authorization')).toBeFalse();
    req.flush({});
  });

  it('fails a protected request with 401 when signed out, without calling the API', async () => {
    setUp(false);
    let status = 0;
    http.post(`${API_BASE_URL}/checkout/purchase`, {}).subscribe({ error: e => status = e.status });
    await new Promise(resolve => setTimeout(resolve));
    backend.expectNone(`${API_BASE_URL}/checkout/purchase`);
    expect(status).toBe(401);
  });
});
