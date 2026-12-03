package com.fredericknguyen.ecommerce.config;

import lombok.Getter;
import lombok.Setter;
import javax.annotation.PostConstruct;
import org.springframework.boot.context.properties.ConfigurationProperties;
import org.springframework.stereotype.Component;

/** Configurable scoring weights and response limits. */
@Component
@ConfigurationProperties(prefix = "fnstore.recommendation")
@Getter
@Setter
public class RecommendationProperties {
    private double categoryWeight = 0.5;
    private double priceWeight = 0.3;
    private double popularityWeight = 0.2;
    private int defaultLimit = 6;
    private int maxLimit = 20;

    /** Fail at startup rather than rank products using invalid settings. */
    @PostConstruct
    public void validate() {
        for (double weight : new double[]{categoryWeight, priceWeight, popularityWeight}) {
            if (!Double.isFinite(weight) || weight < 0 || weight > 1) {
                throw new IllegalArgumentException("Invalid recommendation weight");
            }
        }
        if (Math.abs(categoryWeight + priceWeight + popularityWeight - 1) > 1e-9
                || defaultLimit < 1 || maxLimit < defaultLimit || maxLimit > 100) {
            throw new IllegalArgumentException("Invalid recommendation configuration");
        }
    }
}
