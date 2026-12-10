package com.fredericknguyen.ecommerce.currency;

import java.math.BigDecimal;
import java.util.Optional;

/** Daily exchange rates against USD, the currency all prices are stored in. */
public interface ExchangeRateService {
    String BASE = "USD";

    /** The latest rates for the supported currencies (USD only until the first fetch succeeds). */
    ExchangeRates current();

    /** Units of {@code currency} for 1 USD, if the currency is supported and has a rate. */
    Optional<BigDecimal> rateFor(String currency);
}
