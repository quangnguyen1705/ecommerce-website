package com.fredericknguyen.ecommerce.controller;

import com.fredericknguyen.ecommerce.dto.RecommendationResponse;
import com.fredericknguyen.ecommerce.service.RecommendationService;
import org.springframework.web.bind.annotation.*;

/** Public catalog recommendations for guests and signed-in customers. */
@RestController
@RequestMapping("/api/products")
public class RecommendationController {
    private final RecommendationService service;

    public RecommendationController(RecommendationService service) {
        this.service = service;
    }

    /** GET /api/products/3/recommendations?limit=6 */
    @GetMapping("/{id}/recommendations")
    public RecommendationResponse getRelatedProducts(@PathVariable("id") Long id,
            @RequestParam(name = "limit", required = false) Integer limit) {
        return service.getRelatedProducts(id, limit);
    }
}
