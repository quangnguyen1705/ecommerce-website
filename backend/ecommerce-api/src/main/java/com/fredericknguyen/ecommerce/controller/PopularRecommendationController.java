package com.fredericknguyen.ecommerce.controller;

import com.fredericknguyen.ecommerce.dto.RecommendationResponse;
import com.fredericknguyen.ecommerce.service.RecommendationService;
import org.springframework.web.bind.annotation.*;

/** Public global recommendation endpoints, separate from product-context routes. */
@RestController
@RequestMapping("/api/recommendations")
public class PopularRecommendationController {
    private final RecommendationService service;

    public PopularRecommendationController(RecommendationService service) {
        this.service = service;
    }

    /** GET /api/recommendations/popular?limit=6 */
    @GetMapping("/popular")
    public RecommendationResponse getPopularProducts(
            @RequestParam(name = "limit", required = false) Integer limit) {
        return service.getPopularProducts(limit);
    }
}
