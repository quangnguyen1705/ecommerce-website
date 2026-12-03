package com.fredericknguyen.ecommerce.recommendation;

import com.fredericknguyen.ecommerce.config.RecommendationProperties;
import com.fredericknguyen.ecommerce.dto.RecommendationScoreDto;
import org.springframework.stereotype.Component;
import java.math.BigDecimal;
import java.math.MathContext;

/** Pure scoring operations: no database queries or entity mutations. */
@Component
public class RecommendationScoreCalculator {
    private final RecommendationProperties properties;

    public RecommendationScoreCalculator(RecommendationProperties properties) {
        this.properties = properties;
    }

    /** Calculate normalized price similarity, including free products. */
    public double priceSimilarity(BigDecimal source, BigDecimal candidate) {
        if (source == null || candidate == null || source.signum() < 0 || candidate.signum() < 0) {
            throw new IllegalArgumentException("Prices must be non-negative");
        }
        BigDecimal maximum = source.max(candidate);
        return maximum.signum() == 0 ? 1.0 : source.min(candidate)
                .divide(maximum, MathContext.DECIMAL64).doubleValue();
    }

    /** Normalize sales relative to the most popular eligible candidate. */
    public double popularity(long units, long maximum) {
        return maximum <= 0 ? 0 : Math.min(1.0, Math.max(0.0, (double) units / maximum));
    }

    /** Combine three normalized features using configured weights. */
    public RecommendationScoreDto calculate(boolean sameCategory, BigDecimal source,
            BigDecimal candidate, long units, long maximum) {
        double c = sameCategory ? 1.0 : 0.0;
        double s = priceSimilarity(source, candidate);
        double p = popularity(units, maximum);
        return RecommendationScoreDto.builder().categoryMatch(c).priceSimilarity(s)
                .popularity(p).totalScore(Math.min(1.0, properties.getCategoryWeight() * c
                    + properties.getPriceWeight() * s + properties.getPopularityWeight() * p)).build();
    }
}
