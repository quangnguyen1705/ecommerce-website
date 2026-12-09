import { Component, OnInit } from '@angular/core';
import { forkJoin, of } from 'rxjs';
import { catchError, map } from 'rxjs/operators';

import { ProductCategory } from '../../common/product-category';
import { Product } from '../../common/product';
import { Recommendation } from '../../dto/recommendation';
import { ProductService } from '../../services/product.service';
import { RecommendationService } from '../../services/recommendation.service';
import { CardProduct } from '../../components/product-card/product-card.component';

interface CategoryTile { category: ProductCategory; image: string; count: number | null; }

/**
 * v2.0 home page, built from the Stitch "Home" design.
 * Only real store data is shown: categories, best sellers and newest products come from the API.
 */
@Component({ selector: 'app-home', templateUrl: './home.component.html', styleUrls: ['./home.component.css'] })
export class HomeComponent implements OnInit {
  tiles: CategoryTile[] = [];
  bestSellers: CardProduct[] = [];
  newArrivals: Product[] = [];
  totalProducts: number | null = null;

  categoriesLoading = true;
  categoriesError = '';
  bestLoading = true;
  bestError = '';
  newLoading = true;

  private readonly images: { [key: string]: string } = {
    books: 'books/book-luv2code-1002.png',
    coffeemugs: 'coffeemugs/coffeemug-luv2code-1000.png',
    mousepads: 'mousepads/mousepad-luv2code-1000.png',
    luggagetags: 'luggagetags/luggagetag-luv2code-1000.png'
  };

  constructor(private products: ProductService, private recommendations: RecommendationService) {}

  ngOnInit(): void {
    this.loadCategories();
    this.loadBestSellers();
    this.loadNewArrivals();
  }

  loadCategories(): void {
    this.categoriesLoading = true;
    this.categoriesError = '';
    this.products.getProductCategories().subscribe({
      next: categories => {
        this.tiles = categories.map(category => ({ category, image: this.categoryImage(category.categoryName), count: null }));
        this.categoriesLoading = false;
        // Product counts are a nice-to-have; a failed count just hides the number.
        forkJoin(categories.map(c => this.products.getCatalogPage({ page: 0, size: 1, categoryId: c.id }).pipe(
          map(r => r.page.totalElements as number | null), catchError(() => of(null)))))
          .subscribe(counts => counts.forEach((count, i) => this.tiles[i].count = count));
      },
      error: () => { this.categoriesError = 'Categories are not available right now.'; this.categoriesLoading = false; }
    });
  }

  loadBestSellers(): void {
    this.bestLoading = true;
    this.bestError = '';
    this.recommendations.getPopularProducts(4).subscribe({
      next: response => {
        this.bestSellers = response.recommendations.map((r: Recommendation) =>
          ({ id: r.productId, name: r.productName, imageUrl: r.imageUrl, unitPrice: r.unitPrice }));
        this.bestLoading = false;
      },
      error: () => { this.bestError = 'Best sellers are not available right now.'; this.bestLoading = false; }
    });
  }

  loadNewArrivals(): void {
    this.newLoading = true;
    this.products.getCatalogPage({ page: 0, size: 4, sort: 'dateCreated,desc' }).subscribe({
      next: r => { this.newArrivals = r._embedded.products; this.totalProducts = r.page.totalElements; this.newLoading = false; },
      error: () => { this.newArrivals = []; this.newLoading = false; }
    });
  }

  /** Local category artwork; never assume fixed database identifiers. */
  categoryImage(name: string): string {
    const key = name.toLowerCase().replace(/[^a-z]/g, '');
    return 'assets/images/products/' + (this.images[key] || 'placeholder.png');
  }
}
