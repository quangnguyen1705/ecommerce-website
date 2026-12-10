import { Component } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { Router } from '@angular/router';
import { RouterTestingModule } from '@angular/router/testing';

import { AppComponent } from './app.component';
import { TEST_MODULE } from './testing/test-module';

@Component({ template: '' })
class BlankPage {}

describe('AppComponent', () => {
  beforeEach(async () => {
    await TestBed.configureTestingModule({
      ...TEST_MODULE,
      imports: [...TEST_MODULE.imports.filter(m => m !== RouterTestingModule), RouterTestingModule.withRoutes([
        { path: '', component: BlankPage },
        { path: 'checkout', component: BlankPage },
        { path: 'login', component: BlankPage }
      ])],
      declarations: [AppComponent, BlankPage]
    }).compileComponents();
  });

  async function render(url: string): Promise<HTMLElement> {
    const fixture = TestBed.createComponent(AppComponent);
    await TestBed.inject(Router).navigateByUrl(url);
    fixture.detectChanges();
    return fixture.nativeElement as HTMLElement;
  }

  it('shows the store header and footer on store pages', async () => {
    const page = await render('/');
    expect(page.querySelector('app-store-header')).not.toBeNull();
    expect(page.querySelector('app-store-footer')).not.toBeNull();
  });

  it('uses the minimal header and no footer on checkout', async () => {
    const page = await render('/checkout');
    expect(page.querySelector('app-store-header')).toBeNull();
    expect(page.querySelector('.fn-checkout-header')?.textContent).toContain('Back to cart');
    expect(page.querySelector('app-store-footer')).toBeNull();
  });

  it('shows no store chrome on the sign-in page', async () => {
    const page = await render('/login');
    expect(page.querySelector('app-store-header')).toBeNull();
    expect(page.querySelector('app-store-footer')).toBeNull();
  });
});
