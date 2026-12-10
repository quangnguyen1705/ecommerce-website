import { Component, OnInit, OnDestroy } from '@angular/core';
import { ActivatedRoute, ParamMap, Router } from '@angular/router';
import { combineLatest, Subscription } from 'rxjs';

import { Product } from 'src/app/common/product';
import { ProductCategory } from 'src/app/common/product-category';
import { ProductService } from 'src/app/services/product.service';
import { CurrencyService } from 'src/app/i18n/currency.service';
import { translate } from 'src/app/i18n/translate';
import { CategoryNamePipe } from 'src/app/i18n/i18n.pipes';

/** Sort choices shown in the toolbar; the key is kept in the URL (?sort=...). `label` is a message key. */
export const SORT_OPTIONS = [
  { key: '', label: 'catalog.sort.featured', sort: null },
  { key: 'price-asc', label: 'catalog.sort.priceAsc', sort: 'unitPrice,asc' },
  { key: 'price-desc', label: 'catalog.sort.priceDesc', sort: 'unitPrice,desc' },
  { key: 'name-asc', label: 'catalog.sort.nameAsc', sort: 'name,asc' },
  { key: 'newest', label: 'catalog.sort.newest', sort: 'dateCreated,desc' },
];

export interface PriceRange { min: number | null; max: number | null; }

/** Quick price ranges, in USD like the catalog. null means open-ended. Labels are shown in the shopper's currency. */
export const PRICE_PRESETS: PriceRange[] = [
  { min: null, max: 15 },
  { min: 15, max: 20 },
  { min: 20, max: 25 },
  { min: 25, max: null },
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
  thePageSize = 12;
  theTotalElements = 0;

  loading = false;
  /** Phones get fewer page links so the pager fits without sideways scrolling. */
  narrow = typeof window !== 'undefined' && !!window.matchMedia?.('(max-width: 480px)').matches;
  error = '';
  filtersOpen = false;

  private previousRouteKey = '';
  private request?: Subscription;
  private routeSubscription?: Subscription;

  constructor(private productService: ProductService,
              private route: ActivatedRoute,
              private router: Router,
              readonly currency: CurrencyService) { }

  private readonly categoryPipe = new CategoryNamePipe();

  get categoryName(): string {
    const name = this.categories.find(c => c.id === this.currentCategoryId)?.categoryName;
    return name ? this.categoryPipe.transform(name) : translate('catalog.category');
  }

  get catalogHeading(): string {
    if (this.keyword !== null) return translate('catalog.resultsFor', { keyword: this.keyword });
    return this.currentCategoryId !== null ? this.categoryName : translate('common.allProducts');
  }

  get rangeStart(): number { return this.theTotalElements === 0 ? 0 : (this.thePageNumber - 1) * this.thePageSize + 1; }
  get rangeEnd(): number { return Math.min(this.thePageNumber * this.thePageSize, this.theTotalElements); }
  get hasPriceFilter(): boolean { return this.minPrice !== null || this.maxPrice !== null; }
  get hasAnyFilter(): boolean { return this.hasPriceFilter || this.currentCategoryId !== null || this.keyword !== null; }

  get priceLabel(): string { return this.rangeLabel({ min: this.minPrice, max: this.maxPrice }, 'catalog.priceRange.upTo'); }

  presetLabel(preset: PriceRange): string { return this.rangeLabel(preset, 'catalog.priceRange.under'); }

  /** A USD range in the shopper's currency, e.g. "Under ₫393,750" or "$15 to $20". */
  private rangeLabel(range: PriceRange, onlyMaxKey: string): string {
    const min = range.min === null ? '' : this.currency.format(range.min);
    const max = range.max === null ? '' : this.currency.format(range.max);
    if (range.min !== null && range.max !== null) return translate('catalog.priceRange.between', { min, max });
    if (range.min !== null) return translate('catalog.priceRange.from', { min });
    return translate(onlyMaxKey, { max });
  }

  /** The current USD filter bound shown in the price inputs, in the display currency. */
  priceInput(usd: number | null): string {
    if (usd === null) return '';
    const value = this.currency.fromUsd(usd);
    return String(Math.round(value * 100) / 100);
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
    this.error = 'catalog.loadError';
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

  /** Prices are typed in the shopper's currency and kept in the URL in USD, like the catalog. */
  applyCustomPrice(minValue: string, maxValue: string): void {
    const min = minValue.trim() === '' ? null : Number(minValue);
    const max = maxValue.trim() === '' ? null : Number(maxValue);
    if ((min !== null && !Number.isFinite(min)) || (max !== null && !Number.isFinite(max))) {
      this.priceError = 'catalog.priceError.notNumber';
      return;
    }
    if ((min !== null && min < 0) || (max !== null && max < 0)) {
      this.priceError = 'catalog.priceError.negative';
      return;
    }
    if (min !== null && max !== null && min > max) {
      this.priceError = 'catalog.priceError.minAboveMax';
      return;
    }
    this.priceError = '';
    this.updateQuery({
      minPrice: min === null ? null : this.currency.toUsd(min),
      maxPrice: max === null ? null : this.currency.toUsd(max)
    });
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

}
