import { translate } from 'src/app/i18n/translate';
import { I18nModule } from 'src/app/i18n/i18n.module';
import { HttpClientTestingModule } from '@angular/common/http/testing';
import { NO_ERRORS_SCHEMA } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ActivatedRoute, convertToParamMap, Router } from '@angular/router';
import { of, throwError } from 'rxjs';

import { makeProduct } from 'src/app/common/test-data';
import { CartService } from 'src/app/services/cart.service';
import { ProductService } from 'src/app/services/product.service';
import { RecommendationService } from 'src/app/services/recommendation.service';
import { ProductDetailsComponent } from './product-details.component';

describe('ProductDetailsComponent', () => {
  let component: ProductDetailsComponent;
  let fixture: ComponentFixture<ProductDetailsComponent>;
  let productService: jasmine.SpyObj<ProductService>;
  let cart: jasmine.SpyObj<CartService> & { isCartReady: boolean };
  let router: jasmine.SpyObj<Router>;

  beforeEach(async () => {
    productService = jasmine.createSpyObj('ProductService', ['getProduct', 'getProductCategory']);
    productService.getProduct.and.returnValue(of(makeProduct({ id: 3, unitsInStock: 4 })));
    productService.getProductCategory.and.returnValue(of({ id: 1, categoryName: 'Books' }));
    const recommendations = jasmine.createSpyObj('RecommendationService', ['getRelatedProducts']);
    recommendations.getRelatedProducts.and.returnValue(of({ recommendations: [] }));
    cart = Object.assign(jasmine.createSpyObj('CartService', ['addToCart']), { isCartReady: true });
    router = jasmine.createSpyObj('Router', ['navigate']);
    const paramMap = convertToParamMap({ id: '3' });

    await TestBed.configureTestingModule({
      imports: [I18nModule, HttpClientTestingModule],
      declarations: [ProductDetailsComponent],
      providers: [
        { provide: ProductService, useValue: productService },
        { provide: RecommendationService, useValue: recommendations },
        { provide: CartService, useValue: cart },
        { provide: Router, useValue: router },
        { provide: ActivatedRoute, useValue: { paramMap: of(paramMap), snapshot: { paramMap } } }
      ],
      schemas: [NO_ERRORS_SCHEMA]
    }).compileComponents();

    fixture = TestBed.createComponent(ProductDetailsComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('loads the product and its category', () => {
    expect(component.product?.id).toBe(3);
    expect(component.category?.categoryName).toBe('Books');
    expect(component.loading).toBeFalse();
  });

  it('keeps the quantity between 1 and the stock', () => {
    component.setQuantity(10);
    expect(component.quantity).toBe(4);
    component.changeQuantity(-10);
    expect(component.quantity).toBe(1);
    component.setQuantity('abc');
    expect(component.quantity).toBe(1);
  });

  it('adds the chosen quantity to the cart', () => {
    component.setQuantity(2);
    component.addToCart();
    expect(cart.addToCart).toHaveBeenCalledWith(jasmine.objectContaining({ id: 3 }), 2);
    expect(translate(component.addedMessage)).toContain('2 ×');
  });

  it('Buy now adds the item and opens checkout', () => {
    component.buyNow();
    expect(cart.addToCart).toHaveBeenCalled();
    expect(router.navigate).toHaveBeenCalledWith(['/checkout']);
  });

  it('waits while the cart is still loading', () => {
    cart.isCartReady = false;
    component.addToCart();
    expect(cart.addToCart).not.toHaveBeenCalled();
    expect(component.addedMessage).toBe('product.cartLoading');
  });

  it('shows an error when the product cannot load', () => {
    productService.getProduct.and.returnValue(throwError(() => new Error('404')));
    component.handleProductDetails();
    expect(component.product).toBeUndefined();
    expect(component.error).toBe('product.loadError');
  });
});
