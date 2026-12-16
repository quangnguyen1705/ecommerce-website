import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ActivatedRoute, convertToParamMap } from '@angular/router';

import { TEST_MODULE } from '../../testing/test-module';
import { LoginComponent } from './login.component';

describe('LoginComponent', () => {
  let fixture: ComponentFixture<LoginComponent>;
  let returnUrl: string | null = null;

  beforeEach(async () => {
    returnUrl = null;
    await TestBed.configureTestingModule({
      ...TEST_MODULE,
      declarations: [LoginComponent],
      providers: [...TEST_MODULE.providers, {
        provide: ActivatedRoute,
        useValue: { snapshot: { get queryParamMap() { return convertToParamMap(returnUrl ? { returnUrl } : {}); } } }
      }]
    }).compileComponents();
    // The Okta widget itself is not rendered here: it needs the real Okta service.
    fixture = TestBed.createComponent(LoginComponent);
  });

  it('sends the shopper back to checkout when sign-in started there', () => {
    returnUrl = '/checkout';
    expect((fixture.componentInstance as any).getReturnUrl()).toBe('/checkout');
  });

  it('only trusts known return destinations', () => {
    returnUrl = 'https://evil.example.com';
    expect((fixture.componentInstance as any).getReturnUrl()).toBe('/products');
  });
});
