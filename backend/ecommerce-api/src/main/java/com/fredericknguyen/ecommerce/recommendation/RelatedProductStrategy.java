package com.fredericknguyen.ecommerce.recommendation;

import com.fredericknguyen.ecommerce.dao.RecommendationRepository;
import com.fredericknguyen.ecommerce.dto.RecommendationDto;
import com.fredericknguyen.ecommerce.entity.Product;
import com.fredericknguyen.ecommerce.mapper.RecommendationMapper;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Component;
import org.springframework.web.server.ResponseStatusException;
import java.util.*;
import java.util.stream.Collectors;

/** Rank catalog products by category, price similarity and purchase popularity. */
@Component
public class RelatedProductStrategy implements RecommendationStrategy {
    private final RecommendationRepository repository;
    private final RecommendationScoreCalculator calculator;
    private final RecommendationMapper mapper;

    public RelatedProductStrategy(RecommendationRepository repository,
            RecommendationScoreCalculator calculator, RecommendationMapper mapper) {
        this.repository = repository;
        this.calculator = calculator;
        this.mapper = mapper;
    }

    /** Called inside the service's read-only transaction. */
    @Override
    public List<RecommendationDto> recommend(Long sourceProductId, int limit) {
        Product source = repository.findSource(sourceProductId)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Product not found"));
        if (source.getUnitPrice() == null || source.getUnitPrice().signum() < 0) {
            throw new ResponseStatusException(HttpStatus.CONFLICT, "Source product price is unavailable");
        }
        List<Product> candidates = repository.findCandidates(sourceProductId);
        if (candidates.isEmpty()) return List.of();

        // Aggregate sales once instead of querying inside the scoring loop.
        Map<Long, Long> sales = loadSales(candidates);
        long maximum = sales.values().stream().mapToLong(Long::longValue).max().orElse(0);

        // Functional pipeline: filter, transform, rank and collect.
        return candidates.stream()
                .filter(p -> !Objects.equals(p.getId(), sourceProductId))
                .filter(Product::isActive)
                .filter(p -> p.getUnitsInStock() > 0 && p.getUnitPrice() != null
                        && p.getUnitPrice().signum() >= 0)
                .map(p -> mapper.toDto(p, calculator.calculate(
                        Objects.equals(source.getCategory().getId(), p.getCategory().getId()),
                        source.getUnitPrice(), p.getUnitPrice(), sales.getOrDefault(p.getId(), 0L), maximum)))
                .sorted(Comparator.comparingDouble(RecommendationDto::getRecommendationScore)
                        .reversed().thenComparing(RecommendationDto::getProductId))
                .limit(limit).collect(Collectors.toList());
    }

    /** Count accepted orders, not verified payments or deliveries. */
    private Map<Long, Long> loadSales(List<Product> candidates) {
        List<Long> ids = candidates.stream().map(Product::getId).collect(Collectors.toList());
        Map<Long, Long> sales = new HashMap<>();
        // PLACED is the current FN Store status; extend deliberately when new statuses are introduced.
        for (RecommendationRepository.SalesCount count : repository.findSales(ids, List.of("PLACED"))) {
            sales.put(count.getProductId(), count.getUnitsSold());
        }
        return sales;
    }
}
