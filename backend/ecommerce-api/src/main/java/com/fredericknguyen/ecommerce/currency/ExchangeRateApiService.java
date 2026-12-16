package com.fredericknguyen.ecommerce.currency;

import com.fasterxml.jackson.databind.JsonNode;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.boot.context.event.ApplicationReadyEvent;
import org.springframework.boot.web.client.RestTemplateBuilder;
import org.springframework.context.event.EventListener;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Service;
import org.springframework.web.client.RestTemplate;

import java.math.BigDecimal;
import java.time.Duration;
import java.time.Instant;
import java.util.*;
import java.util.stream.Collectors;

/**
 * Rates from ExchangeRate-API (https://www.exchangerate-api.com), which publishes once a day.
 * Fetched at start-up and then every few hours; the last good rates are kept if a fetch fails,
 * so the store never invents a rate. Without any rate, only USD is offered.
 */
@Service
public class ExchangeRateApiService implements ExchangeRateService {
    private static final Logger log = LoggerFactory.getLogger(ExchangeRateApiService.class);

    private final RestTemplate http;
    private final String url;
    private final Set<String> supported;
    private volatile ExchangeRates current = ExchangeRates.usdOnly();

    public ExchangeRateApiService(RestTemplateBuilder builder,
                                  @Value("${fnstore.currency.supported:USD,VND,CNY,JPY,KRW}") String supported,
                                  @Value("${fnstore.currency.api-key:}") String apiKey,
                                  @Value("${fnstore.currency.open-api-url:https://open.er-api.com/v6/latest/USD}") String openUrl) {
        this.http = builder.setConnectTimeout(Duration.ofSeconds(5)).setReadTimeout(Duration.ofSeconds(10)).build();
        // With a free key the v6 endpoint is used; without one, the open (no key) endpoint.
        this.url = apiKey == null || apiKey.isBlank() ? openUrl
            : "https://v6.exchangerate-api.com/v6/" + apiKey.trim() + "/latest/" + BASE;
        this.supported = Arrays.stream(supported.split(",")).map(String::trim).map(s -> s.toUpperCase(Locale.ROOT))
            .filter(s -> s.matches("[A-Z]{3}")).collect(Collectors.toCollection(LinkedHashSet::new));
        this.supported.add(BASE);
    }

    @Override
    public ExchangeRates current() { return current; }

    @Override
    public Optional<BigDecimal> rateFor(String currency) {
        if (currency == null) return Optional.empty();
        return Optional.ofNullable(current.getRates().get(currency.trim().toUpperCase(Locale.ROOT)));
    }

    @EventListener(ApplicationReadyEvent.class)
    public void onStartup() { refresh(); }

    /** The provider updates daily; checking every 6 hours picks that up within a few hours. */
    @Scheduled(fixedDelayString = "${fnstore.currency.refresh-ms:21600000}", initialDelayString = "${fnstore.currency.refresh-ms:21600000}")
    public void refresh() {
        try {
            JsonNode body = http.getForObject(url, JsonNode.class);
            ExchangeRates parsed = parse(body, supported);
            if (parsed != null) {
                current = parsed;
                log.info("Exchange rates updated for {} (published {})", parsed.getRates().keySet(), parsed.getUpdatedAt());
            } else {
                log.warn("Exchange rate response was not usable; keeping the previous rates");
            }
        } catch (RuntimeException ex) {
            // Never log the URL: with a key, it contains the key.
            log.warn("Exchange rates could not be fetched ({}); keeping the previous rates", ex.getClass().getSimpleName());
        }
    }

    /** Reads both the open and the keyed response format. Returns null when the response is unusable. */
    static ExchangeRates parse(JsonNode body, Set<String> supported) {
        if (body == null || !"success".equals(body.path("result").asText())) return null;
        if (!BASE.equals(body.path("base_code").asText(BASE))) return null;
        JsonNode rates = body.has("conversion_rates") ? body.get("conversion_rates") : body.get("rates");
        if (rates == null || !rates.isObject()) return null;
        Map<String, BigDecimal> result = new LinkedHashMap<>();
        result.put(BASE, BigDecimal.ONE);
        for (String code : supported) {
            JsonNode value = rates.get(code);
            if (!BASE.equals(code) && value != null && value.isNumber() && value.decimalValue().signum() > 0) {
                result.put(code, value.decimalValue());
            }
        }
        long unix = body.path("time_last_update_unix").asLong(0);
        return new ExchangeRates(BASE, unix > 0 ? Instant.ofEpochSecond(unix) : Instant.now(), Collections.unmodifiableMap(result));
    }
}
