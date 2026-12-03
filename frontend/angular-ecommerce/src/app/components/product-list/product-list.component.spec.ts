
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { of } from 'rxjs';

import { Product } from 'src/app/common/product';
import { ProductService } from 'src/app/services/product.service';
import { ProductListComponent } from './product-list.component';

describe('ProductListComponent', () => {

  let component: ProductListComponent;
  let fixture: ComponentFixture<ProductListComponent>;
  let productService: jasmine.SpyObj<ProductService>;

  beforeEach(async () => {

    const products: Product[] = [
      new Product(
        'SKU-001',
        'Laptop',
        'Test Product',
        999.99,
        'assets/images/products/laptop.png',
        true,
        10,
        new Date(),
        new Date()
      )
    ];

    productService = jasmine.createSpyObj<ProductService>(
      'ProductService',
      ['getProductList']
    );

    productService.getProductList.and.returnValue(
      of(products)
    );

    await TestBed.configureTestingModule({
      declarations: [
        ProductListComponent
      ],
      providers: [
        {
          provide: ProductService,
          useValue: productService
        }
      ]
    }).compileComponents();

    fixture = TestBed.createComponent(ProductListComponent);
    component = fixture.componentInstance;

    fixture.detectChanges();

  });

  it('should create and load products', () => {

    expect(component).toBeTruthy();

    expect(productService.getProductList)
      .toHaveBeenCalledTimes(1);

    expect(component.products.length).toBe(1);

    expect(component.products[0].sku).toBe('SKU-001');

  });

});
