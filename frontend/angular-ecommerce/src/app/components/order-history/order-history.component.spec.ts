import { ComponentFixture, TestBed } from '@angular/core/testing';
import { Router } from '@angular/router';
import { of, throwError } from 'rxjs';

import { makeProduct } from 'src/app/common/test-data';
import { OrderHistory } from 'src/app/dto/order-history';
import { CartService } from 'src/app/services/cart.service';
import { OrderHistoryService } from 'src/app/services/order-history.service';
import { ProductService } from 'src/app/services/product.service';
import { TEST_MODULE } from '../../testing/test-module';
import { OrderHistoryComponent } from './order-history.component';

const order = (n: string, items: [number, number][]): OrderHistory => ({
  orderTrackingNumber: n, dateCreated: '2026-12-02T09:14:00', status: 'PENDING',
  totalQuantity: items.reduce((a, [, q]) => a + q, 0), totalPrice: 10,
  items: items.map(([productId, quantity]) => ({ productId, quantity, productName: `P${productId}`, imageUrl: 'x.png', unitPrice: 5 }))
});

describe('OrderHistoryComponent', () => {
  let fixture: ComponentFixture<OrderHistoryComponent>;
  let component: OrderHistoryComponent;
  let history: jasmine.SpyObj<OrderHistoryService>;
  let products: jasmine.SpyObj<ProductService>;
  let cart: jasmine.SpyObj<CartService> & { isCartReady: boolean };
  let router: Router;

  beforeEach(async () => {
    history = jasmine.createSpyObj('OrderHistoryService', ['getOrders']);
    history.getOrders.and.returnValue(of({
      content: [order('abc-111', [[3, 1], [27, 2]]), order('def-222', [[76, 1]])],
      totalElements: 2, totalPages: 1, size: 10, number: 0
    }));
    products = jasmine.createSpyObj('ProductService', ['getProduct']);
    products.getProduct.and.callFake((id: number) => of(makeProduct({ id })));
    cart = Object.assign(jasmine.createSpyObj('CartService', ['addToCart']), { isCartReady: true });

    await TestBed.configureTestingModule({
      ...TEST_MODULE,
      declarations: [OrderHistoryComponent],
      providers: [...TEST_MODULE.providers,
        { provide: OrderHistoryService, useValue: history },
        { provide: ProductService, useValue: products },
        { provide: CartService, useValue: cart }]
    }).compileComponents();
    router = TestBed.inject(Router);
    spyOn(router, 'navigate').and.resolveTo(true);
    fixture = TestBed.createComponent(OrderHistoryComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('loads the first page of orders', () => {
    expect(history.getOrders).toHaveBeenCalledWith(0, 10);
    expect(component.orders.length).toBe(2);
  });

  it('filters by order number', () => {
    component.query = 'DEF';
    expect(component.visibleOrders.map(o => o.orderTrackingNumber)).toEqual(['def-222']);
  });

  it('Buy again adds every item with its quantity, then opens the cart', () => {
    component.buyAgain(component.orders[0]);
    expect(cart.addToCart).toHaveBeenCalledWith(jasmine.objectContaining({ id: 3 }), 1);
    expect(cart.addToCart).toHaveBeenCalledWith(jasmine.objectContaining({ id: 27 }), 2);
    expect(router.navigate).toHaveBeenCalledWith(['/cart-details']);
  });

  it('Buy again explains when a product is gone', () => {
    products.getProduct.and.returnValue(throwError(() => new Error('404')));
    component.buyAgain(component.orders[1]);
    expect(cart.addToCart).not.toHaveBeenCalled();
    expect(component.cartMessage).toBe('orders.unavailable');
  });

  it('asks the shopper to sign in again on 401', () => {
    history.getOrders.and.returnValue(throwError(() => ({ status: 401 })));
    component.loadOrders(0);
    expect(component.needsLogin).toBeTrue();
  });

  describe('order card header', () => {
    const uuid = '4f8a2c1e-7b3d-4e29-9a61-2d5c8e0b7f13';
    const el = (selector: string) => fixture.nativeElement.querySelector(selector) as HTMLElement;

    beforeEach(() => {
      component.orders = [{ ...order(uuid, [[3, 1], [27, 2]]), shipTo: {
        name: 'Đặng Quang', street: '12 Lê Lợi', city: 'Huế', state: 'Thừa Thiên Huế', zipCode: '530000', country: 'Vietnam' } }];
      fixture.detectChanges();
    });

    it('shows a short order number instead of the whole UUID', () => {
      expect(el('.fn-order-number strong').textContent?.trim()).toBe('4F8A2C1E');
      expect(el('.fn-order-number strong').title).toBe(uuid);
    });

    it('finds the order by its short number, with or without # and dashes', () => {
      for (const q of ['#4F8A2C1E', '4f8a-2c1e', uuid]) {
        component.query = q;
        expect(component.visibleOrders.length).withContext(q).toBe(1);
      }
      component.query = '#4F8A2C1F';
      expect(component.visibleOrders.length).toBe(0);
    });

    it('shows the date, total and ship-to name with the address in a popover', () => {
      expect(el('.fn-order-facts').textContent).toContain('Order placed');
      expect(el('.fn-ship-to summary').textContent).toContain('Đặng Quang');
      expect(component.addressLines(component.orders[0])).toEqual(['12 Lê Lợi', 'Huế, Thừa Thiên Huế 530000', 'Vietnam']);
    });

    it('copies the full order number', async () => {
      const write = spyOn(navigator.clipboard, 'writeText').and.resolveTo();
      await component.copyNumber(component.orders[0]);
      expect(write).toHaveBeenCalledWith(uuid);
      expect(component.copied).toBe(uuid);
    });

    it('hides Ship to for old orders without an address', () => {
      component.orders = [order(uuid, [[3, 1]])];
      fixture.detectChanges();
      expect(el('.fn-ship-to')).toBeNull();
    });
  });
});
