package com.fredericknguyen.ecommerce.dto;

import lombok.Getter;
import lombok.Setter;
import lombok.Builder;
import lombok.NoArgsConstructor;
import lombok.AllArgsConstructor;

/** Explainable score components used by the ranking algorithm. */
@Getter
@Setter
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class RecommendationScoreDto {
    // Normalized components, each between zero and one.
    private double categoryMatch;
    private double priceSimilarity;
    private double popularity;
    private double totalScore;
}
