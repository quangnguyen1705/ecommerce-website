import { RecommendationScore } from './recommendation-score';

/** Public recommendation item; not a complete Product entity. */
export interface Recommendation {
  productId: number;
  productName: string;
  imageUrl: string;
  unitPrice: number;
  recommendationScore: number;
  recommendationReason: string;
  scoreDetails: RecommendationScore;
  // Only provided by the popular-product strategy.
    unitsSold?: number;
}
