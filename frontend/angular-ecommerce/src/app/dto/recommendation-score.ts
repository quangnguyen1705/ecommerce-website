/** Normalized scoring components returned by the backend. */
export interface RecommendationScore {
  categoryMatch: number;
  priceSimilarity: number;
  popularity: number;
  totalScore: number;
}
