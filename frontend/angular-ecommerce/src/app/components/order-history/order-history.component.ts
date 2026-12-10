import { Component, OnInit, OnDestroy } from '@angular/core';
import { HttpErrorResponse } from '@angular/common/http';
import { Subscription } from 'rxjs';
import { OrderHistoryService } from '../../services/order-history.service';
import { OrderHistory } from '../../dto/order-history';
import { CartService } from '../../services/cart.service';
import { CartItem } from '../../common/cart-item';
import { Product } from '../../common/product';
import { Router } from '@angular/router';
import { forkJoin } from 'rxjs';
import { ProductService } from '../../services/product.service';
import { hasMessage, translate } from '../../i18n/translate';

/** Display server-paginated orders without caching private order data in browser storage. */
@Component({ selector: 'app-order-history', templateUrl: './order-history.component.html', styleUrls: ['./order-history.component.css'] })
export class OrderHistoryComponent implements OnInit, OnDestroy {
  orders: OrderHistory[] = [];
  page = 0;
  size = 10;
  totalElements = 0;
  totalPages = 0;
  loading = false;
  error = '';
  needsLogin = false;
  private request?: Subscription;
  /** Client-side filter on the current page by order number. */
  query = '';
  expanded = new Set<string>();
  cartMessage = '';

  constructor(private history: OrderHistoryService, private cartService: CartService,
              private products: ProductService, private router: Router) {}

  ngOnInit(): void {
    this.loadOrders(0);
  }

  get visibleOrders(): OrderHistory[] {
    const q = this.query.trim().toLowerCase();
    return q ? this.orders.filter(o => o.orderTrackingNumber.toLowerCase().includes(q)) : this.orders;
  }

  toggle(order: OrderHistory): void {
    const key = order.orderTrackingNumber;
    this.expanded.has(key) ? this.expanded.delete(key) : this.expanded.add(key);
  }

  itemNames(order: OrderHistory): string {
    return order.items.map(i => i.productName).join(', ');
  }

  statusLabel(status: string): string {
    const key = `orders.status.${status}`;
    if (status && hasMessage(key)) return translate(key);
    return status ? status.charAt(0) + status.slice(1).toLowerCase() : translate('orders.status.PLACED');
  }

  /** Put every item of a past order back in the cart at today's price, then open the cart. */
  buyAgain(order: OrderHistory): void {
    this.cartMessage = '';
    if (!this.cartService.isCartReady) { this.cartMessage = 'orders.cartLoading'; return; }
    forkJoin(order.items.map(item => this.products.getProduct(item.productId))).subscribe({
      next: current => {
        current.forEach((product: Product, i: number) => this.cartService.addToCart(new CartItem(product), order.items[i].quantity));
        this.router.navigate(['/cart-details']);
      },
      error: () => this.cartMessage = 'orders.unavailable'
    });
  }

  /** Cancel stale requests when changing pages or leaving the component. */
  loadOrders(page: number): void {
    if (page < 0) return;
    this.request?.unsubscribe();
    this.loading = true;
    this.error = '';
    this.needsLogin = false;
    this.orders = [];
    this.request = this.history.getOrders(page, this.size).subscribe({
      next: response => {
        this.orders = response.content;
        this.page = response.number;
        this.totalPages = response.totalPages;
        this.totalElements = response.totalElements;
        this.loading = false;
      },
      error: (err: HttpErrorResponse) => {
        this.loading = false;
        this.needsLogin = err.status === 401;
        this.error = this.needsLogin ? 'orders.signInAgain' :
          err.status === 403 ? 'orders.forbidden' : 'orders.loadError';
      }
    });
  }
  /** Use the tracking number as a stable rendering key. */
  trackOrder(index: number, order: OrderHistory): string { return order.orderTrackingNumber; }
  ngOnDestroy(): void { this.request?.unsubscribe(); }
}
