import { Component, OnInit, OnDestroy } from '@angular/core';
import { HttpErrorResponse } from '@angular/common/http';
import { Subscription } from 'rxjs';
import { OrderHistoryService } from '../../services/order-history.service';
import { OrderHistory } from '../../dto/order-history';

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

  constructor(private history: OrderHistoryService) {}
  ngOnInit(): void { this.loadOrders(0); }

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
        this.error = this.needsLogin ? 'Please sign in again to view your orders.' :
          err.status === 403 ? 'You do not have permission to view these orders.' : 'Unable to load orders. Please try again.';
      }
    });
  }
  /** Use the tracking number as a stable rendering key. */
  trackOrder(index: number, order: OrderHistory): string { return order.orderTrackingNumber; }
  ngOnDestroy(): void { this.request?.unsubscribe(); }
}
