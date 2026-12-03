import { Component, OnInit, OnDestroy } from '@angular/core';
import { ActivatedRoute } from '@angular/router';

import { Product } from 'src/app/common/product';
import { ProductService } from 'src/app/services/product.service';
import { CartService } from 'src/app/services/cart.service';
import { CartItem } from 'src/app/common/cart-item';

@Component({
  selector: 'app-product-list',
  templateUrl: './product-list-grid.component.html',
  styleUrls: ['./product-list.component.css']
})
export class ProductListComponent implements OnInit, OnDestroy {

  products: Product[] = [];
  currentCategoryId: number = 1;
  previousCategoryId: number = 1;
  searchMode: boolean = false;

   // new properties for pagination
  thePageNumber: number = 1;
  thePageSize: number = 10;
  theTotalElements: number = 0;

  previousKeyword: string = "";
  private previousRouteKey = '';
  loading = false;
  error = '';
  private request?: import('rxjs').Subscription;
  private routeSubscription?: import('rxjs').Subscription;
  get catalogHeading(): string {
    return this.searchMode ? 'Search results: ' + this.previousKeyword :
      this.route.snapshot.paramMap.has('id') ? 'Shop category' : 'All products';
  }

  constructor(private productService: ProductService,
              private cartService: CartService,
              private route: ActivatedRoute) { }

  ngOnDestroy(): void { this.request?.unsubscribe(); this.routeSubscription?.unsubscribe(); }

  ngOnInit(): void {
    this.routeSubscription = this.route.paramMap.subscribe(() => {
      this.listProducts();
    });

  }

   listProducts() {

    // Cancel stale catalog requests and reset pagination on filter changes.
    this.request?.unsubscribe();
    const key = this.route.snapshot.paramMap.get('keyword') !== null ? 'search:' + this.route.snapshot.paramMap.get('keyword') : 'category:' + this.route.snapshot.paramMap.get('id');
    if (key !== this.previousRouteKey) { this.thePageNumber = 1; this.previousRouteKey = key; }
    this.loading = true; this.error = '';
    this.searchMode = this.route.snapshot.paramMap.has('keyword');

    if (this.searchMode) {
      this.handleSearchProducts();
    }
    else {
      this.handleListProducts();
    }

  }

 handleSearchProducts() {

    const theKeyword: string = this.route.snapshot.paramMap.get('keyword')!;

    // if we have a different keyword than previous
    // then set thePageNumber to 1

    if (this.previousKeyword != theKeyword) {
      this.thePageNumber = 1;
    }

    this.previousKeyword = theKeyword;

    console.log(`keyword=${theKeyword}, thePageNumber=${this.thePageNumber}`);

    // now search for the products using keyword
    this.request = this.productService.searchProductsPaginate(this.thePageNumber - 1,
                                               this.thePageSize,
                                               theKeyword).subscribe({ next: this.processResult(), error: () => this.catalogError() });

  }

  handleListProducts() {

    // check if "id" parameter is available
    const hasCategoryId: boolean = this.route.snapshot.paramMap.has('id');

    if (hasCategoryId) {
      // get the "id" param string. convert string to a number using the "+" symbol
      this.currentCategoryId = +this.route.snapshot.paramMap.get('id')!;
    }
    else {
      // /products is the full catalog, not a default Books category.
      this.request = this.productService.getAllProductsPaginate(this.thePageNumber - 1, this.thePageSize)
        .subscribe({ next: this.processResult(), error: () => this.catalogError() });
      return;
    }

    //
    // Check if we have a different category than previous
    // Note: Angular will reuse a component if it is currently being viewed
    //

    // if we have a different category id than previous
    // then set thePageNumber back to 1
    if (this.previousCategoryId != this.currentCategoryId) {
      this.thePageNumber = 1;
    }

    this.previousCategoryId = this.currentCategoryId;

    console.log(`currentCategoryId=${this.currentCategoryId}, thePageNumber=${this.thePageNumber}`);

    // now get the products for the given category id
    this.request = this.productService.getProductListPaginate(this.thePageNumber - 1,
                                               this.thePageSize,
                                               this.currentCategoryId)
                                               .subscribe({ next: this.processResult(), error: () => this.catalogError() });
  }

  updatePageSize(pageSize: string) {
    this.thePageSize = +pageSize;
    this.thePageNumber = 1;
    this.listProducts();
  }

  private catalogError(): void { this.loading = false; this.error = 'Unable to load products. Please try again.'; }

  processResult() {
    return (data: any) => {
      this.loading = false;
      this.products = data._embedded.products;
      this.thePageNumber = data.page.number + 1;
      this.thePageSize = data.page.size;
      this.theTotalElements = data.page.totalElements;
    };
  }

   addToCart(theProduct: Product) {

    console.log(`Adding to cart: ${theProduct.name}, ${theProduct.unitPrice}`);

    // TODO ... do the real work
    const theCartItem = new CartItem(theProduct);

    this.cartService.addToCart(theCartItem);
  }


}
