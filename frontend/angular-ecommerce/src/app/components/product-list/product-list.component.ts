import { Component, OnInit, OnDestroy } from '@angular/core';
import { ActivatedRoute, ParamMap, Router } from '@angular/router';
import { combineLatest, Subscription } from 'rxjs';

import { Product } from 'src/app/common/product';
import { ProductCategory } from 'src/app/common/product-category';
import { ProductService } from 'src/app/services/product.service';
import { CartService } from 'src/app/services/cart.service';
import { CartItem } from 'src/app/common/cart-item';

/** Sort choices shown in the toolbar; the key is kept in the URL (?sort=...). */
export const SORT_OPTIONS = [
  { key: '', label: 'Featured', sort: null },
  { key: 'price-asc', label: 'Price: low to high', sort: 'unitPrice,asc' },
  { key: 'price-desc', label: 'Price: high to low', sort: 'unitPrice,desc' },
  { key: 'name-asc', label: 'Name: A to Z', sort: 'name,asc' },
  { key: 'newest', label: 'Newest', sort: 'dateCreated,desc' },
];

export interface PriceRange { label: string; min: number | null; max: number | null; }

/** Quick price ranges (USD). null means open-ended. */
export const PRICE_PRESETS: PriceRange[] = [
  { label: 'Under $15', min: null, max: 15 },
  { label: '$15 to $20', min: 15, max: 20 },
  { label: '$20 to $25', min: 20, max: 25 },
  { label: '$25 and up', min: 25, max: null },
];

@Component({
  selector: 'app-product-list',
  templateUrl: './product-list-grid.component.html',
  styleUrls: ['./product-list.component.css']
})
export class ProductListComponent implements OnInit, OnDestroy {

  readonly sortOptions = SORT_OPTIONS;
  readonly pricePresets = PRICE_PRESETS;
  readonly pageSizes = [12, 24, 48];

  products: Product[] = [];
  categories: ProductCategory[] = [];

  currentCategoryId: number | null = null;
  keyword: string | null = null;
  sortKey = '';
  minPrice: number | null = null;
  maxPrice: number | null = null;

  priceError = '';

  thePageNumber = 1;
  thePageSize = 24;
  theTotalElements = 0;

  loading = false;
  error = '';
  filtersOpen = false;
  addedId: number | null = null;

  private previousRouteKey = '';
  private request?: Subscription;
  private routeSubscription?: Subscription;
  private addedTimer?: ReturnType<typeof setTimeout>;

  constructor(private productService: ProductService,
              private cartService: CartService,
              private route: ActivatedRoute,
              private router: Router) { }

  get categoryName(): string {
    return this.categories.find(c => c.id === this.currentCategoryId)?.categoryName ?? 'Category';
  }

  get catalogHeading(): string {
    if (this.keyword !== null) return `Results for "${this.keyword}"`;
    return this.currentCategoryId !== null ? this.categoryName : 'All products';
  }

  get rangeStart(): number { return this.theTotalElements === 0 ? 0 : (this.thePageNumber - 1) * this.thePageSize + 1; }
  get rangeEnd(): number { return Math.min(this.thePageNumber * this.thePageSize, this.theTotalElements); }
  get hasPriceFilter(): boolean { return this.minPrice !== null || this.maxPrice !== null; }
  get hasAnyFilter(): boolean { return this.hasPriceFilter || this.currentCategoryId !== null || this.keyword !== null; }

  get priceLabel(): string {
    if (this.minPrice !== null && this.maxPrice !== null) return `$${this.minPrice} to $${this.maxPrice}`;
    if (this.minPrice !== null) return `$${this.minPrice} and up`;
    return `Up to $${this.maxPrice}`;
  }

  ngOnInit(): void {
    this.productService.getProductCategories().subscribe({
      next: data => this.categories = data,
      error: () => this.categories = []
    });
    this.routeSubscription = combineLatest([this.route.paramMap, this.route.queryParamMap])
      .subscribe(([params, query]) => this.readRoute(params, query));
  }

  ngOnDestroy(): void {
    this.request?.unsubscribe();
    this.routeSubscription?.unsubscribe();
    clearTimeout(this.addedTimer);
  }

  private readRoute(params: ParamMap, query: ParamMap): void {
    this.keyword = params.get('keyword');
    this.currentCategoryId = params.has('id') ? +params.get('id')! : null;
    this.sortKey = SORT_OPTIONS.some(o => o.key === query.get('sort')) ? query.get('sort')! : '';
    this.minPrice = this.parsePrice(query.get('minPrice'));
    this.maxPrice = this.parsePrice(query.get('maxPrice'));
    this.priceError = '';

    // Any change of filter or sort starts again at page 1.
    const key = [this.keyword, this.currentCategoryId, this.sortKey, this.minPrice, this.maxPrice].join('|');
    if (key !== this.previousRouteKey) { this.thePageNumber = 1; this.previousRouteKey = key; }
    this.listProducts();
  }

  private parsePrice(value: string | null): number | null {
    if (value === null || value.trim() === '') return null;
    const n = Number(value);
    return Number.isFinite(n) && n >= 0 ? n : null;
  }

  listProducts(): void {
    this.request?.unsubscribe();
    this.loading = true;
    this.error = '';
    this.request = this.productService.getCatalogPage({
      page: this.thePageNumber - 1,
      size: this.thePageSize,
      categoryId: this.currentCategoryId,
      keyword: this.keyword,
      minPrice: this.minPrice,
      maxPrice: this.maxPrice,
      sort: SORT_OPTIONS.find(o => o.key === this.sortKey)?.sort ?? null
    }).subscribe({ next: data => this.processResult(data), error: () => this.catalogError() });
  }

  private processResult(data: any): void {
    this.loading = false;
    this.products = data?._embedded?.products ?? [];
    this.thePageNumber = data.page.number + 1;
    this.thePageSize = data.page.size;
    this.theTotalElements = data.page.totalElements;
  }

  private catalogError(): void {
    this.loading = false;
    this.error = 'We could not load products. Check your connection and try again.';
  }

  /** Write filters to the URL so they survive reloads and can be shared. */
  private updateQuery(changes: { sort?: string | null; minPrice?: number | null; maxPrice?: number | null }): void {
    this.router.navigate([], { relativeTo: this.route, queryParams: changes, queryParamsHandling: 'merge' });
  }

  onSortChange(key: string): void {
    this.updateQuery({ sort: key || null });
  }

  applyPreset(preset: PriceRange): void {
    this.updateQuery(this.isPresetActive(preset)
      ? { minPrice: null, maxPrice: null }
      : { minPrice: preset.min, maxPrice: preset.max });
  }

  isPresetActive(preset: PriceRange): boolean {
    return this.minPrice === preset.min && this.maxPrice === preset.max;
  }

  applyCustomPrice(minValue: string, maxValue: string): void {
    const min = minValue.trim() === '' ? null : Number(minValue);
    const max = maxValue.trim() === '' ? null : Number(maxValue);
    if ((min !== null && !Number.isFinite(min)) || (max !== null && !Number.isFinite(max))) {
      this.priceError = 'Enter prices as numbers.';
      return;
    }
    if ((min !== null && min < 0) || (max !== null && max < 0)) {
      this.priceError = 'Prices cannot be negative.';
      return;
    }
    if (min !== null && max !== null && min > max) {
      this.priceError = 'The minimum price must be lower than the maximum.';
      return;
    }
    this.priceError = '';
    this.updateQuery({ minPrice: min, maxPrice: max });
  }

  clearPrice(): void { this.updateQuery({ minPrice: null, maxPrice: null }); }

  clearAll(): void { this.router.navigate(['/products']); }

  updatePageSize(pageSize: string): void {
    this.thePageSize = +pageSize;
    this.thePageNumber = 1;
    this.listProducts();
  }

  onPageChange(): void {
    this.listProducts();
    window.scrollTo({ top: 0 });
  }

  trackById(_: number, product: Product): number { return product.id; }

  addToCart(theProduct: Product): void {
    this.cartService.addToCart(new CartItem(theProduct));
    this.addedId = theProduct.id;
    clearTimeout(this.addedTimer);
    this.addedTimer = setTimeout(() => this.addedId = null, 1600);
  }
}
