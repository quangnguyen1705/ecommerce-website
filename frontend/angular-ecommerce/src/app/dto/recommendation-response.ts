import { Recommendation } from './recommendation';
import { RecommendationMode } from './recommendation-mode';

/** Shared response for related products and best sellers. */
export interface RecommendationResponse {
  sourceProductId: number | null;
  strategy: RecommendationMode;
  recommendations: Recommendation[];
}
