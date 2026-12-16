import { ComponentFixture, TestBed, fakeAsync, tick } from '@angular/core/testing';

import { CartService } from 'src/app/services/cart.service';
import { TEST_MODULE } from 'src/app/testing/test-module';
import { ProductCardComponent } from './product-card.component';

describe('ProductCardComponent', () => {
  let fixture: ComponentFixture<ProductCardComponent>;
  let component: ProductCardComponent;
  let cart: jasmine.SpyObj<CartService>;

  beforeEach(async () => {
    cart = jasmine.createSpyObj('CartService', ['addToCart']);
    await TestBed.configureTestingModule({
      ...TEST_MODULE,
      declarations: [ProductCardComponent],
      providers: [...TEST_MODULE.providers, { provide: CartService, useValue: cart }]
    }).compileComponents();
    fixture = TestBed.createComponent(ProductCardComponent);
    component = fixture.componentInstance;
    component.product = { id: 3, name: 'Exploring Vue.js', imageUrl: 'x.png', unitPrice: 14.99 };
    fixture.detectChanges();
  });

  it('shows the name and price', () => {
    const text = (fixture.nativeElement as HTMLElement).textContent!;
    expect(text).toContain('Exploring Vue.js');
    expect(text).toContain('$14.99');
  });

  it('adds one to the cart and confirms briefly', fakeAsync(() => {
    component.addToCart();
    expect(cart.addToCart).toHaveBeenCalledWith(jasmine.objectContaining({ id: 3, unitPrice: 14.99 }));
    expect(component.added).toBeTrue();
    tick(1600);
    expect(component.added).toBeFalse();
  }));

  it('does not add a product that is out of stock', () => {
    component.product = { ...component.product, unitsInStock: 0 };
    component.addToCart();
    expect(cart.addToCart).not.toHaveBeenCalled();
  });
});
