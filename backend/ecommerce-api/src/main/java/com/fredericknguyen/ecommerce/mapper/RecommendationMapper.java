package com.fredericknguyen.ecommerce.mapper;

import com.fredericknguyen.ecommerce.dto.RecommendationDto;
import com.fredericknguyen.ecommerce.dto.RecommendationScoreDto;
import com.fredericknguyen.ecommerce.entity.Product;
import org.springframework.stereotype.Component;

/** Convert ranked catalog products to public DTOs without querying the database. */
@Component
public class RecommendationMapper {
    /** Preserve the current price and provide a simple explanation. */
    public RecommendationDto toDto(Product product, RecommendationScoreDto score) {
        String reason = score.getCategoryMatch() == 1
                ? "Same product category" : "Price similarity and purchase popularity";
        return RecommendationDto.builder().productId(product.getId())
                .productName(product.getName()).imageUrl(product.getImageUrl())
                .unitPrice(product.getUnitPrice()).recommendationScore(score.getTotalScore())
                .recommendationReason(reason).scoreDetails(score).build();
    }

    /** Map a best seller using current catalog price and normalized sales score. */
    public RecommendationDto toPopularDto(Product product, long units, double popularity) {
        // Category and price similarity are not applicable to global ranking.
        RecommendationScoreDto score = RecommendationScoreDto.builder()
                .categoryMatch(0).priceSimilarity(0).popularity(popularity)
                .totalScore(popularity).build();
        return RecommendationDto.builder().productId(product.getId())
                .productName(product.getName()).imageUrl(product.getImageUrl())
                .unitPrice(product.getUnitPrice()).recommendationScore(popularity)
                .recommendationReason("Popular product based on order quantities")
                .scoreDetails(score).unitsSold(units).build();
    }
}
