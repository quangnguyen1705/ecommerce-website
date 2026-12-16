import { Component, Input, OnDestroy } from '@angular/core';
import { CartItem } from 'src/app/common/cart-item';
import { Product } from 'src/app/common/product';
import { CartService } from 'src/app/services/cart.service';

/** The minimum a card needs; works for catalog products and recommendation items. */
export interface CardProduct {
  id: number;
  name: string;
  imageUrl: string;
  unitPrice: number;
  unitsInStock?: number;
}

/**
 * Product card used on the home page, product list and related products.
 * Layout from the Stitch "FN Store v2.0" designs: image on a tinted panel,
 * small category label, name, price and an icon add-to-cart button.
 */
@Component({
  selector: 'app-product-card',
  templateUrl: './product-card.component.html',
  styleUrls: ['./product-card.component.css']
})
export class ProductCardComponent implements OnDestroy {
  @Input() product!: CardProduct;
  @Input() label = '';
  @Input() badge = '';
  /** 'cta' = orange add button (best sellers), 'quiet' = outlined (other rows). */
  @Input() tone: 'cta' | 'quiet' = 'cta';

  added = false;
  private timer?: ReturnType<typeof setTimeout>;

  constructor(private cartService: CartService) {}

  get outOfStock(): boolean { return this.product.unitsInStock !== undefined && this.product.unitsInStock <= 0; }

  addToCart(): void {
    if (this.outOfStock) return;
    const { id, name, imageUrl, unitPrice } = this.product;
    this.cartService.addToCart(new CartItem({ id, name, imageUrl, unitPrice } as Product));
    this.added = true;
    clearTimeout(this.timer);
    this.timer = setTimeout(() => this.added = false, 1600);
  }

  ngOnDestroy(): void { clearTimeout(this.timer); }
}
