package com.fredericknguyen.ecommerce.currency;

import lombok.AllArgsConstructor;
import lombok.Getter;

import java.math.BigDecimal;
import java.time.Instant;
import java.util.Collections;
import java.util.Map;

/** USD rates for the supported currencies, as served by GET /api/exchange-rates. */
@Getter
@AllArgsConstructor
public class ExchangeRates {
    /** Prices are stored in this currency. */
    private final String base;
    /** When the provider published these rates; null when no rates were fetched yet. */
    private final Instant updatedAt;
    /** Units of each currency for 1 USD. Always contains USD = 1. */
    private final Map<String, BigDecimal> rates;

    public static ExchangeRates usdOnly() {
        return new ExchangeRates(ExchangeRateService.BASE, null, Collections.singletonMap(ExchangeRateService.BASE, BigDecimal.ONE));
    }
}
