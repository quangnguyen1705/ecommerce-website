import { Injectable } from '@angular/core';
import { HttpErrorResponse } from '@angular/common/http';
import { BehaviorSubject, forkJoin, of } from 'rxjs';
import { catchError, map, timeout } from 'rxjs/operators';
import { CartItem } from '../common/cart-item';
import { ProductService } from './product.service';
import { CartStorageService } from './cart-storage.service';
import { CartStorageItem } from '../dto/cart-storage-item';

export type CartRestoreState = 'loading' | 'ready' | 'error';

@Injectable({ providedIn: 'root' })
export class CartService {
  // Keep this array reference stable for CartDetailsComponent.
  readonly cartItems: CartItem[] = [];
  readonly totalPrice = new BehaviorSubject<number>(0);
  readonly totalQuantity = new BehaviorSubject<number>(0);
  readonly restoreState = new BehaviorSubject<CartRestoreState>('loading');
  readonly cartMessage = new BehaviorSubject<string>('');
  private restorationInProgress = false;

  constructor(private storage: CartStorageService, private productService: ProductService) {
    this.restoreCart();
  }

  get isCartReady(): boolean { return this.restoreState.value === 'ready'; }

  /** Restore the full cart atomically; keep persisted references on network failure. */
  restoreCart(): void {
    if (this.restorationInProgress || this.isCartReady) return;
    this.restorationInProgress = true;
    this.restoreState.next('loading');
    this.cartMessage.next('');
    let refs: CartStorageItem[];
    try {
      refs = this.storage.load();
    } catch {
      this.failRestore('Unable to read saved cart. Retry or discard the saved cart.');
      return;
    }
    if (!refs.length) { this.finishRestore([], 0); return; }

    // Resolve current product data. A confirmed 404 is removable; other failures
    // abort the entire restoration without replacing the persisted cart.
    forkJoin(refs.map(ref => this.productService.getProduct(ref.productId).pipe(
      timeout(15000),
      map(product => {
        if (!product || product.id !== ref.productId || !Number.isFinite(product.unitPrice) || product.unitPrice < 0) {
          throw new Error('Invalid product response.');
        }
        const item = new CartItem(product);
        item.quantity = ref.quantity;
        return item as CartItem | null;
      }),
      catchError((error: unknown) => {
        if (error instanceof HttpErrorResponse && error.status === 404) return of(null);
        throw error;
      })
    ))).subscribe({
      next: results => {
        const items = results.filter((item): item is CartItem => item !== null);
        this.finishRestore(items, refs.length - items.length);
      },
      error: () => this.failRestore('Unable to restore shopping cart. Saved items are kept. Please retry.')
    });
  }

  private finishRestore(items: CartItem[], missing: number): void {
    this.cartItems.splice(0, this.cartItems.length, ...items);
    this.computeCartTotals();
    this.restorationInProgress = false;
    if (missing) {
      this.cartMessage.next(`${missing} unavailable product(s) removed from the cart.`);
      this.persistCart();
    }
    this.restoreState.next('ready');
  }

  private failRestore(message: string): void {
    this.restorationInProgress = false;
    this.cartMessage.next(message);
    this.restoreState.next('error');
  }

  /** Explicit recovery action for corrupt storage or an unrecoverable saved cart. */
  discardSavedCart(): void {
    if (this.restoreState.value !== 'error') return;
    try { this.storage.clear(); }
    catch { this.cartMessage.next('Unable to clear saved cart. Check browser storage settings.'); return; }
    this.cartMessage.next('');
    this.finishRestore([], 0);
  }

  /** Guard existing callers while asynchronous restoration is pending. */
  private allowMutation(): boolean {
    if (this.isCartReady) return true;
    this.cartMessage.next(this.restorationInProgress
      ? 'Restoring your shopping cart. Please try again shortly.'
      : 'Restore your saved cart before changing items.');
    return false;
  }

  /** Add one item, or `quantity` items (product detail page), to the cart. */
  addToCart(theCartItem: CartItem, quantity = 1): void {
    if (!this.allowMutation()) return;
    if (!Number.isSafeInteger(quantity) || quantity < 1) return;
    const existing = this.cartItems.find(item => item.id === theCartItem.id);
    if (existing) {
      if (!Number.isSafeInteger(existing.quantity + quantity)) return;
      existing.quantity += quantity;
    } else {
      theCartItem.quantity = quantity;
      this.cartItems.push(theCartItem);
    }
    this.commitCartChange();
  }

  decrementQuantity(theCartItem: CartItem): void {
    if (!this.allowMutation()) return;
    const existing = this.cartItems.find(item => item.id === theCartItem.id);
    if (!existing) return;
    if (existing.quantity <= 1) { this.remove(existing); return; }
    existing.quantity--;
    this.commitCartChange();
  }

  remove(theCartItem: CartItem): void {
    if (!this.allowMutation()) return;
    const index = this.cartItems.findIndex(item => item.id === theCartItem.id);
    if (index < 0) return;
    this.cartItems.splice(index, 1);
    this.commitCartChange();
  }

  /** Call only after confirmed order success, or an explicit clear-cart action. */
  clearCart(): void {
    if (!this.allowMutation()) return;
    this.cartItems.splice(0);
    this.commitCartChange();
  }

  /** Calculation only: components may call this even while restoration is pending. */
  computeCartTotals(): void {
    const price = this.cartItems.reduce((sum, item) => sum + item.unitPrice * item.quantity, 0);
    const quantity = this.cartItems.reduce((sum, item) => sum + item.quantity, 0);
    this.totalPrice.next(Math.round(price * 100) / 100);
    this.totalQuantity.next(quantity);
  }

  private commitCartChange(): void {
    this.cartMessage.next('');
    this.persistCart();
    this.computeCartTotals();
  }

  /** Storage failure must be visible: runtime cart remains usable, but F5 may not retain it. */
  private persistCart(): void {
    try {
      this.storage.save(this.cartItems.map(item => ({ productId: item.id, quantity: item.quantity })));
    } catch {
      this.cartMessage.next('Unable to save cart changes in this browser. Refresh may restore an older cart.');
    }
  }

  logCartData(totalPriceValue: number, totalQuantityValue: number): void {
    console.log(`[FN Store] Cart: ${totalQuantityValue} item(s), $${totalPriceValue.toFixed(2)}`);
  }
}
