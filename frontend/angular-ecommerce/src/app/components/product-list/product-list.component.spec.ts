import { NO_ERRORS_SCHEMA } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ActivatedRoute, convertToParamMap, Router } from '@angular/router';
import { HttpClientTestingModule, HttpTestingController } from '@angular/common/http/testing';
import { BehaviorSubject, of, throwError } from 'rxjs';

import { I18nModule } from 'src/app/i18n/i18n.module';
import { LanguageService, LANGUAGE_STORAGE_KEY } from 'src/app/i18n/language.service';

import { makeProduct } from 'src/app/common/test-data';
import { ProductService } from 'src/app/services/product.service';
import { PRICE_PRESETS, ProductListComponent } from './product-list.component';

describe('ProductListComponent', () => {
  let component: ProductListComponent;
  let fixture: ComponentFixture<ProductListComponent>;
  let productService: jasmine.SpyObj<ProductService>;
  let router: jasmine.SpyObj<Router>;
  const params = new BehaviorSubject(convertToParamMap({}));
  const query = new BehaviorSubject(convertToParamMap({}));

  beforeEach(async () => {
    productService = jasmine.createSpyObj('ProductService', ['getCatalogPage', 'getProductCategories']);
    productService.getProductCategories.and.returnValue(of([]));
    productService.getCatalogPage.and.returnValue(of({
      _embedded: { products: [makeProduct()] },
      page: { size: 12, totalElements: 1, totalPages: 1, number: 0 }
    }));
    router = jasmine.createSpyObj('Router', ['navigate']);
    params.next(convertToParamMap({}));
    query.next(convertToParamMap({}));

    await TestBed.configureTestingModule({
      imports: [HttpClientTestingModule, I18nModule],
      declarations: [ProductListComponent],
      providers: [
        { provide: ProductService, useValue: productService },
        { provide: Router, useValue: router },
        { provide: ActivatedRoute, useValue: { paramMap: params, queryParamMap: query } }
      ],
      schemas: [NO_ERRORS_SCHEMA]
    }).compileComponents();

    fixture = TestBed.createComponent(ProductListComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('loads the first page of all products', () => {
    expect(component.products.length).toBe(1);
    expect(productService.getCatalogPage).toHaveBeenCalledWith(jasmine.objectContaining({ page: 0, size: 12, sort: null }));
  });

  it('reads sort and price from the URL', () => {
    params.next(convertToParamMap({ id: '2' }));
    query.next(convertToParamMap({ sort: 'price-asc', minPrice: '15', maxPrice: '20' }));
    expect(productService.getCatalogPage).toHaveBeenCalledWith(jasmine.objectContaining({
      categoryId: 2, minPrice: 15, maxPrice: 20, sort: 'unitPrice,asc'
    }));
  });

  it('ignores an unknown sort key', () => {
    query.next(convertToParamMap({ sort: 'cheapest' }));
    expect(component.sortKey).toBe('');
  });

  it('toggles a price preset in the URL', () => {
    component.applyPreset(PRICE_PRESETS[1]);
    expect(router.navigate).toHaveBeenCalledWith([], jasmine.objectContaining({ queryParams: { minPrice: 15, maxPrice: 20 } }));
    component.minPrice = 15; component.maxPrice = 20;
    component.applyPreset(PRICE_PRESETS[1]);
    expect(router.navigate).toHaveBeenCalledWith([], jasmine.objectContaining({ queryParams: { minPrice: null, maxPrice: null } }));
  });

  it('rejects an invalid custom price range', () => {
    component.applyCustomPrice('30', '10');
    expect(component.priceError).toBe('catalog.priceError.minAboveMax');
    component.applyCustomPrice('-1', '');
    expect(component.priceError).toBe('catalog.priceError.negative');
    component.applyCustomPrice('abc', '');
    expect(component.priceError).toBe('catalog.priceError.notNumber');
    expect(router.navigate).not.toHaveBeenCalled();
  });

  it('shows an error when the catalog cannot load', () => {
    productService.getCatalogPage.and.returnValue(throwError(() => new Error('offline')));
    component.listProducts();
    expect(component.loading).toBeFalse();
    expect(component.error).toBe('catalog.loadError');
  });

  describe('in another language and currency', () => {
    let language: LanguageService;

    beforeEach(() => {
      language = TestBed.inject(LanguageService);
      language.use('vi');
      // The currency service asks the backend for today's rates.
      TestBed.inject(HttpTestingController).match(r => r.url.endsWith('/exchange-rates'))
        .forEach(r => r.flush({ base: 'USD', updatedAt: '2026-12-10T00:00:00Z', rates: { USD: 1, VND: 25000 } }));
    });

    afterEach(() => { language.use('en'); localStorage.removeItem(LANGUAGE_STORAGE_KEY); });

    it('shows the heading and preset labels in Vietnamese and VND', () => {
      expect(component.catalogHeading).toBe('Tất cả sản phẩm');
      const label = component.presetLabel(PRICE_PRESETS[0]).replace(/\s/g, ' ');
      expect(label).toContain('Dưới');
      expect(label).toContain('375.000');
      expect(label).toContain('₫');
    });

    it('converts a custom price typed in VND back to USD for the URL', () => {
      component.applyCustomPrice('250000', '500000');
      expect(router.navigate).toHaveBeenCalledWith([], jasmine.objectContaining({ queryParams: { minPrice: 10, maxPrice: 20 } }));
    });

    it('shows the current USD filter in VND in the inputs', () => {
      expect(component.priceInput(15)).toBe('375000');
    });
  });
});
