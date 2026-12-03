import { Component, Input, OnChanges, OnDestroy } from '@angular/core';
import { Subscription } from 'rxjs';
import { finalize } from 'rxjs/operators';
import { RecommendationMode } from '../../dto/recommendation-mode';
import { Recommendation } from '../../dto/recommendation';
import { RecommendationService } from '../../services/recommendation.service';
import { ProductService } from '../../services/product.service';
import { CartService } from '../../services/cart.service';
import { CartItem } from '../../common/cart-item';

/** Reusable public recommendation section for catalog and detail pages. */
@Component({
  selector: 'app-recommendation',
  templateUrl: './recommendation.component.html',
  styleUrls: ['./recommendation.component.css']
})
export class RecommendationComponent implements OnChanges, OnDestroy {
  @Input() mode: RecommendationMode = 'POPULAR_PRODUCTS';
  @Input() productId: number | null = null;
  @Input() limit = 6;
  @Input() showScores = false;

  items: Recommendation[] = [];
  loading = false;
  error = '';
  cartMessage = '';
  cartError = '';
  addingId: number | null = null;

  private loadSubscription?: Subscription;
  private addSubscription?: Subscription;

  constructor(
    private recommendationService: RecommendationService,
    private productService: ProductService,
    private cartService: CartService
  ) {}

  get heading(): string {
    return this.mode === 'RELATED_PRODUCTS' ? 'You may also like' : 'Best Sellers';
  }

  /** Reload when a parent changes the mode, source product or limit. */
  ngOnChanges(): void {
    this.loadRecommendations();
  }

  /** Cancel stale requests so old product results cannot overwrite new ones. */
  loadRecommendations(): void {
    this.loadSubscription?.unsubscribe();
    this.addSubscription?.unsubscribe();
    this.items = [];
    this.error = '';
    this.cartMessage = '';
    this.cartError = '';
    this.loading = false;

    if (this.mode === 'RELATED_PRODUCTS' &&
        (this.productId === null || !Number.isSafeInteger(this.productId) || this.productId <= 0)) {
      return;
    }

    this.loading = true;
    const request = this.mode === 'RELATED_PRODUCTS'
      ? this.recommendationService.getRelatedProducts(this.productId!, this.limit)
      : this.recommendationService.getPopularProducts(this.limit);

    this.loadSubscription = request.pipe(
      finalize(() => this.loading = false)
    ).subscribe({
      // Preserve the ranking returned by the backend.
      next: response => this.items = response.recommendations,
      error: () => this.error = 'Recommendations are unavailable. Please try again.'
    });
  }

  /** Fetch the latest full Product before using the existing shopping cart. */
  addToCart(item: Recommendation): void {
    if (this.addingId !== null) return;
    this.addingId = item.productId;
    this.cartMessage = '';
    this.cartError = '';

    this.addSubscription = this.productService.getProduct(item.productId).pipe(
      finalize(() => this.addingId = null)
    ).subscribe({
      next: product => {
        const quantity = this.cartService.cartItems.find(p => p.id === product.id)?.quantity ?? 0;
        if (product.id !== item.productId || !product.active ||
            !Number.isFinite(product.unitPrice) || product.unitPrice < 0 ||
            !Number.isFinite(product.unitsInStock) || product.unitsInStock <= quantity) {
          this.cartError = 'This product is unavailable or the stock limit has been reached.';
          return;
        }
        // CartService owns quantity updates, totals and persistence.
        this.cartService.addToCart(new CartItem(product));
        // Confirm synchronous cart changes before announcing success.
        const updated = this.cartService.cartItems.find(p => p.id === product.id)?.quantity ?? 0;
        if (updated > quantity) {
          this.cartMessage = `${product.name} added to your cart.`;
        } else {
          this.cartError = 'Cart update not confirmed. Please check your cart and try again.';
        }
      },
      error: () => this.cartError = 'Could not load the product. Please try again.'
    });
  }

  /** Preserve DOM nodes when the recommendation list changes. */
  trackByProductId(index: number, item: Recommendation): number {
    return item.productId;
  }

  /** Cancel outstanding HTTP subscriptions when the section is removed. */
  ngOnDestroy(): void {
    this.loadSubscription?.unsubscribe();
    this.addSubscription?.unsubscribe();
  }
}
