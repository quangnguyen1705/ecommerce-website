package com.fredericknguyen.ecommerce.service;

import com.fredericknguyen.ecommerce.config.RecommendationProperties;
import com.fredericknguyen.ecommerce.dto.RecommendationResponse;
import com.fredericknguyen.ecommerce.recommendation.RelatedProductStrategy;
import com.fredericknguyen.ecommerce.recommendation.PopularProductStrategy;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

/** Validate requests and orchestrate the selected strategy. */
@Service
public class RecommendationServiceImpl implements RecommendationService {
    private final RelatedProductStrategy strategy;
    private final RecommendationProperties properties;
    private final PopularProductStrategy popularStrategy;

    public RecommendationServiceImpl(RelatedProductStrategy strategy, RecommendationProperties properties, PopularProductStrategy popularStrategy) {
        this.strategy = strategy;
        this.properties = properties;
        this.popularStrategy = popularStrategy;
    }

    /** Keep database reads inside one read-only transaction. */
    @Override
    @Transactional(readOnly = true)
    public RecommendationResponse getRelatedProducts(Long productId, Integer limit) {
        int requested = validateLimit(limit);
        if (productId == null || productId <= 0) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Invalid product ID or recommendation limit");
        }
        return RecommendationResponse.builder().sourceProductId(productId)
                .strategy("RELATED_PRODUCTS").recommendations(strategy.recommend(productId, requested)).build();
    }

    /** Return global best sellers using the shared response contract. */
    @Override
    @Transactional(readOnly = true)
    public RecommendationResponse getPopularProducts(Integer limit) {
        int requested = validateLimit(limit);
        return RecommendationResponse.builder().sourceProductId(null)
                .strategy("POPULAR_PRODUCTS")
                .recommendations(popularStrategy.recommend(requested)).build();
    }

    /** Apply the same pagination limit rules to every recommendation strategy. */
    private int validateLimit(Integer limit) {
        int requested = limit == null ? properties.getDefaultLimit() : limit;
        if (requested < 1 || requested > properties.getMaxLimit()) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Invalid recommendation limit");
        }
        return requested;
    }
}
