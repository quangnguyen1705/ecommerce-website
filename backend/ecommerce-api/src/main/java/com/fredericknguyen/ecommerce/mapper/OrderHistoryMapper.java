package com.fredericknguyen.ecommerce.mapper;

import com.fredericknguyen.ecommerce.dto.OrderHistoryDto;
import com.fredericknguyen.ecommerce.dto.OrderHistoryItemDto;
import com.fredericknguyen.ecommerce.entity.Order;
import com.fredericknguyen.ecommerce.entity.OrderItem;
import org.springframework.stereotype.Component;
import java.util.Comparator;
import java.util.Map;
import java.util.Optional;
import java.util.stream.Collectors;

/** Maps already-loaded entities to API DTOs; performs no database queries. */
@Component
public class OrderHistoryMapper {
    public OrderHistoryDto toDto(Order order, Map<Long, String> names) {
        return OrderHistoryDto.builder()
            .orderTrackingNumber(order.getOrderTrackingNumber())
            .totalQuantity(order.getTotalQuantity())
            .totalPrice(order.getTotalPrice())
            .currency(order.getCurrency())
            .exchangeRate(order.getExchangeRate())
            .status(order.getStatus())
            .dateCreated(order.getDateCreated())
            .items(order.getOrderItems().stream()
                .sorted(Comparator.comparing(OrderItem::getId))
                .map(item -> toItemDto(item, names))
                .collect(Collectors.toList()))
            .build();
    }

    public OrderHistoryItemDto toItemDto(OrderItem item, Map<Long, String> names) {
        return OrderHistoryItemDto.builder()
            .productId(item.getProductId())
            .productName(Optional.ofNullable(names.get(item.getProductId()))
                .orElse("Product #" + item.getProductId()))
            .imageUrl(item.getImageUrl())
            .quantity(item.getQuantity())
            .unitPrice(item.getUnitPrice())
            .build();
    }
}
