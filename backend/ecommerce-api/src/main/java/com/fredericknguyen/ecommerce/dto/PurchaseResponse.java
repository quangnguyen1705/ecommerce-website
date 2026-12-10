package com.fredericknguyen.ecommerce.dto;

import lombok.AllArgsConstructor;
import lombok.Data;

import java.math.BigDecimal;

@Data
@AllArgsConstructor
public class PurchaseResponse {

    private final String orderTrackingNumber;
    /** Currency recorded on the order and its USD rate at the time. */
    private final String currency;
    private final BigDecimal exchangeRate;

}
