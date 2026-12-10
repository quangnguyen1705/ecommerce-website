package com.fredericknguyen.ecommerce.controller;

import com.fredericknguyen.ecommerce.currency.ExchangeRateService;
import com.fredericknguyen.ecommerce.currency.ExchangeRates;
import org.springframework.http.CacheControl;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.time.Duration;

/** Public: the storefront shows USD prices in the shopper's currency with these rates. */
@RestController
@RequestMapping("/api/exchange-rates")
public class ExchangeRateController {
    private final ExchangeRateService rates;

    public ExchangeRateController(ExchangeRateService rates) { this.rates = rates; }

    /** GET /api/exchange-rates → { base: "USD", updatedAt, rates: { USD: 1, VND: ..., ... } } */
    @GetMapping
    public ResponseEntity<ExchangeRates> current() {
        return ResponseEntity.ok().cacheControl(CacheControl.maxAge(Duration.ofHours(1)).cachePublic()).body(rates.current());
    }
}
