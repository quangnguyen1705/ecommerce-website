import { TestBed } from '@angular/core/testing';

import { CartItem } from '../common/cart-item';
import { makeProduct } from '../common/test-data';
import { TEST_MODULE } from '../testing/test-module';
import { CartService } from './cart.service';
import { CartStorageService } from './cart-storage.service';

describe('CartService', () => {
  let service: CartService;

  beforeEach(() => {
    // An empty saved cart, so the service is ready at once.
    const storage = jasmine.createSpyObj('CartStorageService', ['load', 'save', 'clear']);
    storage.load.and.returnValue([]);
    TestBed.configureTestingModule({ ...TEST_MODULE, providers: [...TEST_MODULE.providers, { provide: CartStorageService, useValue: storage }] });
    service = TestBed.inject(CartService);
  });

  it('is ready with an empty saved cart', () => {
    expect(service.isCartReady).toBeTrue();
    expect(service.totalQuantity.value).toBe(0);
  });

  it('adds a chosen quantity and merges repeat adds', () => {
    service.addToCart(new CartItem(makeProduct({ id: 3, unitPrice: 10 })), 2);
    service.addToCart(new CartItem(makeProduct({ id: 3, unitPrice: 10 })));
    expect(service.cartItems.length).toBe(1);
    expect(service.totalQuantity.value).toBe(3);
    expect(service.totalPrice.value).toBe(30);
  });

  it('ignores a quantity below 1', () => {
    service.addToCart(new CartItem(makeProduct()), 0);
    expect(service.cartItems.length).toBe(0);
  });
});
