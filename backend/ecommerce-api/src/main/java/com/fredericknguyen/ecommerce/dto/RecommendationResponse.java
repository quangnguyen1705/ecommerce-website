package com.fredericknguyen.ecommerce.dto;

import lombok.Getter;
import lombok.Setter;
import lombok.Builder;
import lombok.NoArgsConstructor;
import lombok.AllArgsConstructor;
import java.util.List;

/** Stable API response for related products. */
@Getter
@Setter
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class RecommendationResponse {
    private Long sourceProductId;
    private String strategy;
    private List<RecommendationDto> recommendations;
}
