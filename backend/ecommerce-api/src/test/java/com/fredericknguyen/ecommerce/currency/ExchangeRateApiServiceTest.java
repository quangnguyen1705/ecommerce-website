package com.fredericknguyen.ecommerce.currency;

import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.boot.test.web.client.MockServerRestTemplateCustomizer;
import org.springframework.boot.web.client.RestTemplateBuilder;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.test.web.client.MockRestServiceServer;

import java.math.BigDecimal;
import java.time.Instant;

import static org.assertj.core.api.Assertions.assertThat;
import static org.springframework.test.web.client.match.MockRestRequestMatchers.requestTo;
import static org.springframework.test.web.client.response.MockRestResponseCreators.withStatus;
import static org.springframework.test.web.client.response.MockRestResponseCreators.withSuccess;

/** Runs without a database or network: the provider is a mock server. */
class ExchangeRateApiServiceTest {
    private static final String OPEN_URL = "https://open.er-api.com/v6/latest/USD";
    private static final String OPEN_BODY = "{\"result\":\"success\",\"base_code\":\"USD\",\"time_last_update_unix\":1765324800,"
        + "\"rates\":{\"USD\":1,\"VND\":26345.5,\"JPY\":155.2,\"KRW\":1468.1,\"CNY\":7.07,\"EUR\":0.86}}";

    private MockServerRestTemplateCustomizer customizer;

    @BeforeEach
    void setUp() { customizer = new MockServerRestTemplateCustomizer(); }

    private ExchangeRateApiService service(String key) {
        return new ExchangeRateApiService(new RestTemplateBuilder(customizer), "USD,VND,CNY,JPY,KRW", key, OPEN_URL);
    }

    private MockRestServiceServer server() { return customizer.getServer(); }

    @Test
    void offersOnlyUsdBeforeTheFirstFetch() {
        ExchangeRateApiService rates = service("");
        assertThat(rates.current().getRates()).containsOnlyKeys("USD");
        assertThat(rates.rateFor("VND")).isEmpty();
        assertThat(rates.rateFor("USD")).contains(BigDecimal.ONE);
    }

    @Test
    void keepsOnlyTheSupportedCurrencies() {
        ExchangeRateApiService rates = service("");
        server().expect(requestTo(OPEN_URL)).andRespond(withSuccess(OPEN_BODY, MediaType.APPLICATION_JSON));
        rates.refresh();
        assertThat(rates.current().getRates()).containsOnlyKeys("USD", "VND", "CNY", "JPY", "KRW");
        assertThat(rates.rateFor("vnd")).contains(new BigDecimal("26345.5"));
        assertThat(rates.rateFor("EUR")).isEmpty();
        assertThat(rates.current().getUpdatedAt()).isEqualTo(Instant.ofEpochSecond(1765324800));
        server().verify();
    }

    @Test
    void usesTheKeyedEndpointAndItsFormatWhenAKeyIsSet() {
        ExchangeRateApiService rates = service("test-key");
        server().expect(requestTo("https://v6.exchangerate-api.com/v6/test-key/latest/USD")).andRespond(withSuccess(
            "{\"result\":\"success\",\"base_code\":\"USD\",\"conversion_rates\":{\"USD\":1,\"JPY\":150}}", MediaType.APPLICATION_JSON));
        rates.refresh();
        assertThat(rates.rateFor("JPY")).contains(new BigDecimal("150"));
        assertThat(rates.rateFor("VND")).isEmpty();
    }

    @Test
    void keepsThePreviousRatesWhenAFetchFails() {
        ExchangeRateApiService rates = service("");
        server().expect(requestTo(OPEN_URL)).andRespond(withSuccess(OPEN_BODY, MediaType.APPLICATION_JSON));
        server().expect(requestTo(OPEN_URL)).andRespond(withStatus(HttpStatus.TOO_MANY_REQUESTS));
        server().expect(requestTo(OPEN_URL)).andRespond(withSuccess("{\"result\":\"error\"}", MediaType.APPLICATION_JSON));
        rates.refresh();
        rates.refresh();
        rates.refresh();
        assertThat(rates.rateFor("VND")).contains(new BigDecimal("26345.5"));
    }

    @Test
    void ignoresZeroNegativeAndNonNumericRates() {
        ExchangeRateApiService rates = service("");
        server().expect(requestTo(OPEN_URL)).andRespond(withSuccess(
            "{\"result\":\"success\",\"base_code\":\"USD\",\"rates\":{\"VND\":0,\"JPY\":-1,\"KRW\":\"x\",\"CNY\":7}}", MediaType.APPLICATION_JSON));
        rates.refresh();
        assertThat(rates.current().getRates()).containsOnlyKeys("USD", "CNY");
    }
}
