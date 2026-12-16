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

/** Lower-case order number without "#", dashes or spaces, for searching. */
function compactNumber(value: string): string {
  return value.toLowerCase().replace(/[#\s-]/g, '');
}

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
  /** Order whose number was just copied. */
  copied = '';
  private copiedTimer?: ReturnType<typeof setTimeout>;

  constructor(private history: OrderHistoryService, private cartService: CartService,
              private products: ProductService, private router: Router) {}

  ngOnInit(): void {
    this.loadOrders(0);
  }

  /** Matches the short or the full order number, with or without "#", dashes or spaces. */
  get visibleOrders(): OrderHistory[] {
    const q = compactNumber(this.query);
    return q ? this.orders.filter(o => compactNumber(o.orderTrackingNumber).includes(q)) : this.orders;
  }

  /** Short, readable order number: the first 8 characters of the tracking UUID, e.g. 4F8A2C1E. */
  shortNumber(order: OrderHistory): string {
    const compact = order.orderTrackingNumber.replace(/-/g, '');
    return (compact.length > 12 ? compact.slice(0, 8) : order.orderTrackingNumber).toUpperCase();
  }

  /** Address lines for the Ship to popover, without empty parts. */
  addressLines(order: OrderHistory): string[] {
    const s = order.shipTo;
    if (!s) return [];
    const cityLine = [s.city, [s.state, s.zipCode].filter(Boolean).join(' ')].filter(Boolean).join(', ');
    return [s.street, cityLine, s.country].filter((line): line is string => !!line && !!line.trim());
  }

  /** Copy the full tracking number (support may ask for it); confirm through a live region. */
  async copyNumber(order: OrderHistory): Promise<void> {
    try {
      await navigator.clipboard.writeText(order.orderTrackingNumber);
      this.copied = order.orderTrackingNumber;
      clearTimeout(this.copiedTimer);
      this.copiedTimer = setTimeout(() => this.copied = '', 2500);
    } catch {
      this.copied = '';
    }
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
  ngOnDestroy(): void { this.request?.unsubscribe(); clearTimeout(this.copiedTimer); }
}
