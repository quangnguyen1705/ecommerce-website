package com.fredericknguyen.ecommerce.dto;

import lombok.Getter;
import lombok.Setter;
import lombok.Builder;
import lombok.NoArgsConstructor;
import lombok.AllArgsConstructor;
import java.math.BigDecimal;
import java.util.Date;
import java.util.List;
import java.util.ArrayList;

/** Order read model; independent of JPA entities. */
@Getter
@Setter
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class OrderHistoryDto {
    private String orderTrackingNumber;
    private int totalQuantity;
    private BigDecimal totalPrice;
    /** Currency the order was placed in and its USD rate then; null for orders before v2.0 (USD). */
    private String currency;
    private BigDecimal exchangeRate;
    private String status;
    private Date dateCreated;
    /** Recipient and shipping address; null when the order has none. */
    private ShipToDto shipTo;
    @Builder.Default
    private List<OrderHistoryItemDto> items = new ArrayList<>();
}
