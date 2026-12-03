package com.fredericknguyen.ecommerce.service;

import com.fredericknguyen.ecommerce.dto.RecommendationResponse;

/** Application-facing recommendation operations. */
public interface RecommendationService {
    /** Return ranked related products using the configured default if limit is absent. */
    RecommendationResponse getRelatedProducts(Long productId, Integer limit);
    /** Return global best sellers without a source product. */
    RecommendationResponse getPopularProducts(Integer limit);
}
