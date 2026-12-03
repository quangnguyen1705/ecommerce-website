package com.fredericknguyen.ecommerce.recommendation;

import com.fredericknguyen.ecommerce.dao.RecommendationRepository;
import com.fredericknguyen.ecommerce.dto.RecommendationDto;
import com.fredericknguyen.ecommerce.entity.Product;
import com.fredericknguyen.ecommerce.mapper.RecommendationMapper;
import org.springframework.stereotype.Component;
import java.util.*;
import java.util.stream.Collectors;

/** Global sales ranking, independent of the product currently being viewed. */
@Component
public class PopularProductStrategy {
    private final RecommendationRepository repository;
    private final RecommendationScoreCalculator calculator;
    private final RecommendationMapper mapper;

    /** Inject shared query, scoring and mapping components. */
    public PopularProductStrategy(RecommendationRepository repository,
            RecommendationScoreCalculator calculator, RecommendationMapper mapper) {
        this.repository = repository;
        this.calculator = calculator;
        this.mapper = mapper;
    }

    /**
     * Rank eligible products by ordered quantity, then product ID.
     * @param limit maximum result count, validated by the service
     * @return ranked products with positive historical sales
     */
    public List<RecommendationDto> recommend(int limit) {
        List<Product> candidates = repository.findPopularCandidates();
        if (candidates.isEmpty()) return List.of();

        // Reuse the aggregate query; never query inside the scoring loop.
        List<Long> ids = candidates.stream().map(Product::getId).collect(Collectors.toList());
        Map<Long, Long> sales = new HashMap<>();
        for (RecommendationRepository.SalesCount row : repository.findSales(ids, List.of("PLACED"))) {
            sales.put(row.getProductId(), row.getUnitsSold());
        }
        long maximum = sales.values().stream().mapToLong(Long::longValue).max().orElse(0L);
        if (maximum <= 0) return List.of();

        // Rank by exact integer quantities, not rounded floating-point scores.
        return candidates.stream()
                .filter(p -> sales.getOrDefault(p.getId(), 0L) > 0)
                .sorted(Comparator.<Product>comparingLong(p -> sales.get(p.getId()))
                        .reversed().thenComparing(Product::getId))
                .limit(limit)
                .map(p -> mapper.toPopularDto(p, sales.get(p.getId()),
                        calculator.popularity(sales.get(p.getId()), maximum)))
                .collect(Collectors.toList());
    }
}
