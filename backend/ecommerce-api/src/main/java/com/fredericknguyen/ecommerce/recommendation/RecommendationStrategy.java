package com.fredericknguyen.ecommerce.recommendation;

import com.fredericknguyen.ecommerce.dto.RecommendationDto;
import java.util.List;

/** Contract for product-context recommendation strategies. */
public interface RecommendationStrategy {
    /** Rank eligible products for the given source product. */
    List<RecommendationDto> recommend(Long sourceProductId, int limit);
}
