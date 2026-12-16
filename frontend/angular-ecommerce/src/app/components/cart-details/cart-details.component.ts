import { Component, OnInit, OnDestroy } from '@angular/core';
import { CartItem } from 'src/app/common/cart-item';
import { Subscription } from 'rxjs';
import { CartService } from 'src/app/services/cart.service';
import { RecommendationService } from 'src/app/services/recommendation.service';
import { CardProduct } from '../product-card/product-card.component';
import { CurrencyService } from 'src/app/i18n/currency.service';
import { translate } from 'src/app/i18n/translate';

@Component({
  selector: 'app-cart-details',
  templateUrl: './cart-details.component.html',
  styleUrls: ['./cart-details.component.css']
})
export class CartDetailsComponent implements OnInit, OnDestroy {

  cartItems: CartItem[] = [];
  totalPrice: number = 0;
  totalQuantity: number = 0;

  /** The last removed line, kept so the shopper can undo the removal. */
  lastRemoved: { item: CartItem; quantity: number } | null = null;

  private readonly subscriptions = new Subscription();
  private undoTimer?: ReturnType<typeof setTimeout>;

  suggestions: CardProduct[] = [];

  constructor(public readonly cartService: CartService, private recommendations: RecommendationService,
              readonly currency: CurrencyService) { }

  ngOnDestroy(): void {
    this.subscriptions.unsubscribe();
    clearTimeout(this.undoTimer);
  }

  ngOnInit(): void {
    this.listCartDetails();
    // Suggestions are optional; the row is hidden on failure.
    this.subscriptions.add(this.recommendations.getPopularProducts(8).subscribe({
      next: r => this.suggestions = r.recommendations
        .map(x => ({ id: x.productId, name: x.productName, imageUrl: x.imageUrl, unitPrice: x.unitPrice })),
      error: () => this.suggestions = []
    }));
  }

  /** Up to four popular products that are not already in the cart. */
  get visibleSuggestions(): CardProduct[] {
    return this.suggestions.filter(s => !this.cartItems.some(i => i.id === s.id)).slice(0, 4);
  }

  listCartDetails() {
    // Same array reference as the service, so the view follows every change.
    this.cartItems = this.cartService.cartItems;
    this.subscriptions.add(this.cartService.totalPrice.subscribe(data => this.totalPrice = data));
    this.subscriptions.add(this.cartService.totalQuantity.subscribe(data => this.totalQuantity = data));
    this.cartService.computeCartTotals();
  }

  incrementQuantity(theCartItem: CartItem): void {
    this.cartService.addToCart(theCartItem);
  }

  decrementQuantity(theCartItem: CartItem): void {
    if (theCartItem.quantity <= 1) { this.remove(theCartItem); return; }
    this.cartService.decrementQuantity(theCartItem);
  }

  remove(theCartItem: CartItem): void {
    const quantity = theCartItem.quantity;
    this.cartService.remove(theCartItem);
    if (this.cartItems.includes(theCartItem)) return; // cart not ready; nothing removed
    this.lastRemoved = { item: theCartItem, quantity };
    clearTimeout(this.undoTimer);
    this.undoTimer = setTimeout(() => this.lastRemoved = null, 8000);
  }

  undoRemove(): void {
    if (!this.lastRemoved) return;
    const { item, quantity } = this.lastRemoved;
    this.cartService.addToCart(item, quantity);
    this.lastRemoved = null;
    clearTimeout(this.undoTimer);
  }

  retryRestore(): void { this.cartService.restoreCart(); }

  discardSavedCart(): void {
    if (window.confirm(translate('cart.discardConfirm'))) this.cartService.discardSavedCart();
  }

  trackById(_: number, item: CartItem): number { return item.id; }
}
