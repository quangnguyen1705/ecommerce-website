import { Component, OnInit } from '@angular/core';
import { RecommendationService } from '../../services/recommendation.service';
import { CardProduct } from '../../components/product-card/product-card.component';

/** Public best-seller ranking (Stitch "Best sellers" design), from the recommendation engine. */
@Component({
  selector: 'app-best-sellers',
  templateUrl: './best-sellers.component.html',
  styleUrls: ['./best-sellers.component.css']
})
export class BestSellersComponent implements OnInit {
  items: CardProduct[] = [];
  loading = true;
  error = '';

  constructor(private recommendations: RecommendationService) {}

  ngOnInit(): void { this.load(); }

  load(): void {
    this.loading = true;
    this.error = '';
    this.recommendations.getPopularProducts(20).subscribe({
      next: r => {
        this.items = r.recommendations.map(x => ({ id: x.productId, name: x.productName, imageUrl: x.imageUrl, unitPrice: x.unitPrice }));
        this.loading = false;
      },
      error: () => { this.error = 'Best sellers are not available right now.'; this.loading = false; }
    });
  }
}
