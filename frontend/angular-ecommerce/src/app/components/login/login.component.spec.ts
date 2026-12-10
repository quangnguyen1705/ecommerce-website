import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ActivatedRoute, convertToParamMap, Router } from '@angular/router';
import { IdentityService } from '../../services/identity.service';
import { fakeIdentity, TEST_MODULE } from '../../testing/test-module';
import { LoginComponent } from './login.component';

describe('LoginComponent', () => {
  let fixture: ComponentFixture<LoginComponent>;
  let component: LoginComponent;
  let identity: ReturnType<typeof fakeIdentity>;
  let params: Record<string, string>;

  function configure(options: { signedIn?: boolean; configured?: boolean; params?: Record<string, string> } = {}): void {
    params = options.params ?? {};
    identity = fakeIdentity(options.signedIn ?? false, options.configured ?? true);
    TestBed.configureTestingModule({
      ...TEST_MODULE,
      declarations: [LoginComponent],
      providers: [
        { provide: IdentityService, useValue: identity },
        { provide: ActivatedRoute, useValue: { snapshot: { get queryParamMap() { return convertToParamMap(params); } } } }
      ]
    });
  }

  function create(options: { signedIn?: boolean; configured?: boolean; params?: Record<string, string> } = {}): void {
    configure(options);
    fixture = TestBed.createComponent(LoginComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  }

  const el = (selector: string) => fixture.nativeElement.querySelector(selector) as HTMLElement;

  it('sends the shopper back to checkout when sign-in started there', () => {
    create({ params: { returnUrl: '/checkout' } });
    expect(component.getReturnUrl()).toBe('/checkout');
  });

  it('only trusts known return destinations', () => {
    create({ params: { returnUrl: 'https://evil.example.com' } });
    expect(component.getReturnUrl()).toBe('/products');
  });

  it('opens on the Create account tab from the account menu link', () => {
    create({ params: { mode: 'signup' } });
    expect(el('#fn-auth-tab-signup').getAttribute('aria-selected')).toBe('true');
    expect(el('button[type=submit]').textContent).toContain('Create account');
  });

  it('starts Auth0 sign-up with the email as a hint and the return route', async () => {
    create({ params: { returnUrl: '/checkout' } });
    el('#fn-auth-tab-signup').click();
    component.email.setValue('new.shopper@example.com');
    fixture.detectChanges();
    // Submit through the form, as the shopper does (Enter or the button).
    (el('button[type=submit]') as HTMLButtonElement).click();
    await fixture.whenStable();
    expect(identity.signIn).toHaveBeenCalledWith({ email: 'new.shopper@example.com', signUp: true, returnUrl: '/checkout' });
  });

  it('starts Google sign-in directly', async () => {
    create();
    await component.continueWithGoogle();
    expect(identity.signIn).toHaveBeenCalledWith({ google: true, returnUrl: '/products' });
  });

  it('does not leave the page with an invalid or accented email', async () => {
    create();
    component.email.setValue('khách@ví-dụ.vn');
    await component.continueWithEmail();
    fixture.detectChanges();
    expect(identity.signIn).not.toHaveBeenCalled();
    expect(el('.fn-auth-field-error')).toBeTruthy();
  });

  it('explains when sign-in is not set up and disables the buttons', () => {
    create({ configured: false });
    expect(el('.fn-auth-alert').textContent).toContain('not set up');
    expect((el('button[type=submit]') as HTMLButtonElement).disabled).toBeTrue();
    expect((el('.fn-auth-google') as HTMLButtonElement).disabled).toBeTrue();
  });

  it('skips the page when the shopper is already signed in', () => {
    configure({ signedIn: true, params: { returnUrl: '/order-history' } });
    const navigate = spyOn(TestBed.inject(Router), 'navigateByUrl').and.returnValue(Promise.resolve(true));
    TestBed.createComponent(LoginComponent).detectChanges();
    expect(navigate).toHaveBeenCalledWith('/order-history', { replaceUrl: true });
  });
});
