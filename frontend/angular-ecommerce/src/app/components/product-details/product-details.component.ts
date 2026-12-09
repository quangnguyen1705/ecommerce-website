import { Component, OnDestroy, OnInit } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { Subscription } from 'rxjs';

import { Product } from 'src/app/common/product';
import { ProductCategory } from 'src/app/common/product-category';
import { ProductService } from 'src/app/services/product.service';
import { CartService } from 'src/app/services/cart.service';
import { CartItem } from 'src/app/common/cart-item';

/** Most units a shopper can add in one go from the detail page. */
const MAX_QUANTITY = 99;

@Component({
  selector: 'app-product-details',
  templateUrl: './product-details.component.html',
  styleUrls: ['./product-details.component.css']
})
export class ProductDetailsComponent implements OnInit, OnDestroy {

  product?: Product;
  category?: ProductCategory;
  quantity = 1;
  loading = true;
  error = '';
  addedMessage = '';

  private routeSubscription?: Subscription;
  private requests = new Subscription();
  private addedTimer?: ReturnType<typeof setTimeout>;

  constructor(private productService: ProductService,
              private cartService: CartService,
              private route: ActivatedRoute) { }

  get maxQuantity(): number {
    const stock = this.product?.unitsInStock ?? MAX_QUANTITY;
    return Math.max(1, Math.min(MAX_QUANTITY, stock));
  }

  get inStock(): boolean { return (this.product?.unitsInStock ?? 0) > 0; }
  get lowStock(): boolean { return this.inStock && (this.product?.unitsInStock ?? 0) <= 5; }

  ngOnInit(): void {
    this.routeSubscription = this.route.paramMap.subscribe(() => this.handleProductDetails());
  }

  ngOnDestroy(): void {
    this.routeSubscription?.unsubscribe();
    this.requests.unsubscribe();
    clearTimeout(this.addedTimer);
  }

  handleProductDetails(): void {
    const theProductId: number = +this.route.snapshot.paramMap.get('id')!;
    this.requests.unsubscribe();
    this.requests = new Subscription();
    this.loading = true;
    this.error = '';
    this.quantity = 1;
    this.addedMessage = '';
    this.category = undefined;

    this.requests.add(this.productService.getProduct(theProductId).subscribe({
      next: data => { this.product = data; this.loading = false; },
      error: () => {
        this.loading = false;
        this.product = undefined;
        this.error = 'We could not load this product. It may no longer be available.';
      }
    }));
    // The category only feeds the breadcrumb, so a failure is ignored.
    this.requests.add(this.productService.getProductCategory(theProductId).subscribe({
      next: data => this.category = data,
      error: () => this.category = undefined
    }));
  }

  changeQuantity(step: number): void {
    this.setQuantity(this.quantity + step);
  }

  setQuantity(value: number | string): void {
    const n = Math.floor(Number(value));
    this.quantity = Number.isFinite(n) ? Math.min(this.maxQuantity, Math.max(1, n)) : 1;
  }

  addToCart(): void {
    if (!this.product || !this.inStock) return;
    if (!this.cartService.isCartReady) {
      this.addedMessage = 'Your cart is still loading. Please try again in a moment.';
      return;
    }
    this.cartService.addToCart(new CartItem(this.product), this.quantity);
    this.addedMessage = `${this.quantity} × ${this.product.name} added to your cart.`;
    clearTimeout(this.addedTimer);
    this.addedTimer = setTimeout(() => this.addedMessage = '', 4000);
  }
}
