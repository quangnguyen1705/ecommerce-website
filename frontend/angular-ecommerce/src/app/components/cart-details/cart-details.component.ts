import { Component, OnInit, OnDestroy } from '@angular/core';
import { CartItem } from 'src/app/common/cart-item';
import { Subscription } from 'rxjs';
import { CartService } from 'src/app/services/cart.service';

@Component({
  selector: 'app-cart-details',
  templateUrl: './cart-details.component.html',
  styleUrls: ['./cart-details.component.css']
})
export class CartDetailsComponent implements OnInit, OnDestroy {

  cartItems: CartItem[] = [];
  totalPrice: number = 0;
  totalQuantity: number = 0;

  private readonly subscriptions = new Subscription();

  constructor(public readonly cartService: CartService) { }

  ngOnDestroy(): void { this.subscriptions.unsubscribe(); }

  ngOnInit(): void {
    this.listCartDetails();
  }

  listCartDetails() {

    // get a handle to the cart items
    this.cartItems = this.cartService.cartItems;

    // subscribe to the cart totalPrice
    this.subscriptions.add(this.cartService.totalPrice.subscribe(
      data => this.totalPrice = data
    ));

    // subscribe to the cart totalQuantity
    this.subscriptions.add(this.cartService.totalQuantity.subscribe(
      data => this.totalQuantity = data
    ));

    // compute cart total price and quantity
    this.cartService.computeCartTotals();
  }

  incrementQuantity(theCartItem: CartItem): void {
    this.cartService.addToCart(theCartItem);
  }

  decrementQuantity(theCartItem: CartItem): void {
      this.cartService.decrementQuantity(theCartItem);
  }

  remove(theCartItem: CartItem): void {
      this.cartService.remove(theCartItem);
  }
}
