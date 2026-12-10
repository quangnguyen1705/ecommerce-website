import { Component, OnInit, OnDestroy } from '@angular/core';
import { Subscription } from 'rxjs';
import { CartService } from 'src/app/services/cart.service';
import { translate } from 'src/app/i18n/translate';

@Component({
  selector: 'app-cart-status',
  templateUrl: './cart-status.component.html',
  styleUrls: ['./cart-status.component.css']
})
export class CartStatusComponent implements OnInit, OnDestroy {

  totalPrice: number = 0.00;
  totalQuantity: number = 0;

  private readonly subscriptions = new Subscription();

  constructor(public readonly cartService: CartService) { }

  ngOnDestroy(): void { this.subscriptions.unsubscribe(); }

  ngOnInit(): void {
    this.updateCartStatus();
  }

  retryCart(): void { this.cartService.restoreCart(); }

  discardSavedCart(): void {
    if (window.confirm(translate('cart.discardConfirm'))) this.cartService.discardSavedCart();
  }

  updateCartStatus() {

    // subscribe to the cart totalPrice
    this.subscriptions.add(this.cartService.totalPrice.subscribe(
      data => this.totalPrice = data
    ));

    // subscribe to the cart totalQuantity
    this.subscriptions.add(this.cartService.totalQuantity.subscribe(
      data => this.totalQuantity = data
    ));
  }

}
