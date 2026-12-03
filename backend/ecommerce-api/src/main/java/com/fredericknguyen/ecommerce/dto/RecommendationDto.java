package com.fredericknguyen.ecommerce.dto;

import lombok.Getter;
import lombok.Setter;
import lombok.Builder;
import lombok.NoArgsConstructor;
import lombok.AllArgsConstructor;
import java.math.BigDecimal;

/** Public product recommendation; contains no customer data. */
@Getter
@Setter
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class RecommendationDto {
    private Long productId;
    private String productName;
    private String imageUrl;
    // Current catalog price, not the historical purchase price.
    private BigDecimal unitPrice;
    private double recommendationScore;
    private String recommendationReason;
    private RecommendationScoreDto scoreDetails;

    /** Historical ordered quantity; exposed only by the best-seller strategy. */
    @com.fasterxml.jackson.annotation.JsonInclude(com.fasterxml.jackson.annotation.JsonInclude.Include.NON_NULL)
    private Long unitsSold;
}
