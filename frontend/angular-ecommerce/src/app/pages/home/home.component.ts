import { Component, OnInit } from '@angular/core';
import { ProductCategory } from '../../common/product-category';
import { ProductService } from '../../services/product.service';

/** Public storefront; categories and recommendations are loaded from the API. */
@Component({ selector: 'app-home', templateUrl: './home.component.html', styleUrls: ['./home.component.css'] })
export class HomeComponent implements OnInit {
  categories: ProductCategory[] = [];
  loading = false;
  error = '';
  private readonly images: { [key: string]: string } = {
    books: 'books/book-luv2code-1002.png',
    coffeemugs: 'coffeemugs/coffeemug-luv2code-1000.png',
    mousepads: 'mousepads/mousepad-luv2code-1000.png',
    luggagetags: 'luggagetags/luggagetag-luv2code-1000.png'
  };
  constructor(private products: ProductService) {}
  ngOnInit(): void { this.loadCategories(); }
  loadCategories(): void {
    if (this.loading) return;
    this.loading = true; this.error = '';
    this.products.getProductCategories().subscribe({
      next: categories => { this.categories = categories; this.loading = false; },
      error: () => { this.error = 'Categories are temporarily unavailable.'; this.loading = false; }
    });
  }
  /** Use local category artwork; never assume fixed database identifiers. */
  categoryImage(name: string): string {
    const key = name.toLowerCase().replace(/[^a-z]/g, '');
    return 'assets/images/products/' + (this.images[key] || 'placeholder.png');
  }
}
