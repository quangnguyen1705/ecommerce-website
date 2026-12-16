import { TestBed } from '@angular/core/testing';
import { HttpClientTestingModule, HttpTestingController } from '@angular/common/http/testing';

import { ProductService } from './product.service';

describe('ProductService', () => {
  let service: ProductService;

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [HttpClientTestingModule]
    });

    service = TestBed.inject(ProductService);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });

  describe('getCatalogPage', () => {
    let http: HttpTestingController;
    beforeEach(() => http = TestBed.inject(HttpTestingController));
    afterEach(() => http.verify());

    it('uses the price search inside a category, with a stable sort', () => {
      service.getCatalogPage({ page: 0, size: 12, categoryId: 2, minPrice: 15, maxPrice: null, sort: 'unitPrice,asc' }).subscribe();
      const req = http.expectOne(r => r.url.endsWith('/products/search/findByCategoryIdAndUnitPriceBetween'));
      expect(req.request.params.get('id')).toBe('2');
      expect(req.request.params.get('minPrice')).toBe('15');
      expect(Number(req.request.params.get('maxPrice'))).toBeGreaterThan(15);
      expect(req.request.params.getAll('sort')).toEqual(['unitPrice,asc', 'id,asc']);
      req.flush({});
    });

    it('lists all products when there is no filter', () => {
      service.getCatalogPage({ page: 1, size: 24 }).subscribe();
      const req = http.expectOne(r => r.url.endsWith('/products'));
      expect(req.request.params.get('page')).toBe('1');
      expect(req.request.params.has('sort')).toBeFalse();
      req.flush({});
    });

    it('searches by name and price together', () => {
      service.getCatalogPage({ page: 0, size: 12, keyword: 'mug', maxPrice: 20 }).subscribe();
      const req = http.expectOne(r => r.url.endsWith('/search/findByNameContainingAndUnitPriceBetween'));
      expect(req.request.params.get('name')).toBe('mug');
      expect(req.request.params.get('minPrice')).toBe('0');
      req.flush({});
    });
  });
});
