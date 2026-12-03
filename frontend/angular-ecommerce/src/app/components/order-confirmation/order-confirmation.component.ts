import { Component, OnInit, AfterViewInit } from '@angular/core';
import { ViewportScroller } from '@angular/common';
import { OrderConfirmation } from '../../dto/order-confirmation';
import { OrderConfirmationService } from '../../services/order-confirmation.service';

@Component({
  selector: 'app-order-confirmation',
  templateUrl: './order-confirmation.component.html',
  styleUrls: ['./order-confirmation.component.css']
})
export class OrderConfirmationComponent implements OnInit, AfterViewInit {
  order: OrderConfirmation | null = null;
  copyMessage = '';

  constructor(
    private confirmationService: OrderConfirmationService,
    private viewportScroller: ViewportScroller
  ) {}

  /** Read the snapshot created only after a successful purchase response. */
  ngOnInit(): void { this.order = this.confirmationService.getOrderConfirmation(); }

  /** Start the confirmation page at the top, below the fixed store header. */
  ngAfterViewInit(): void {
    this.viewportScroller.scrollToPosition([0, 0]);
  }

  /** Copy the internal order reference, not a carrier shipment number. */
  async copyTrackingNumber(): Promise<void> {
    if (!this.order) return;
    try {
      await navigator.clipboard.writeText(this.order.orderTrackingNumber);
      this.copyMessage = 'Copied!';
    } catch {
      this.copyMessage = 'Please select and copy the number manually.';
    }
  }

  /** Release the confirmation snapshot when the customer continues shopping. */
  continueShopping(): void { this.confirmationService.clearOrderConfirmation(); }
}
