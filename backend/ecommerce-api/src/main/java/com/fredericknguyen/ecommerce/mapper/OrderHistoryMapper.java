package com.fredericknguyen.ecommerce.mapper;

import com.fredericknguyen.ecommerce.dto.OrderHistoryDto;
import com.fredericknguyen.ecommerce.dto.OrderHistoryItemDto;
import com.fredericknguyen.ecommerce.dto.ShipToDto;
import com.fredericknguyen.ecommerce.entity.Address;
import com.fredericknguyen.ecommerce.entity.Customer;
import com.fredericknguyen.ecommerce.entity.Order;
import com.fredericknguyen.ecommerce.entity.OrderItem;
import org.springframework.stereotype.Component;
import java.util.Comparator;
import java.util.Map;
import java.util.Optional;
import java.util.Objects;
import java.util.stream.Collectors;
import java.util.stream.Stream;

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
            .shipTo(toShipTo(order))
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

    /** Recipient name from the customer and the order's shipping address; null when neither exists. */
    public ShipToDto toShipTo(Order order) {
        Customer customer = order.getCustomer();
        Address address = order.getShippingAddress();
        String name = customer == null ? null : Stream.of(customer.getFirstName(), customer.getLastName())
            .filter(Objects::nonNull).map(String::trim).filter(part -> !part.isEmpty())
            .collect(Collectors.joining(" "));
        if ((name == null || name.isEmpty()) && address == null) return null;
        ShipToDto.ShipToDtoBuilder shipTo = ShipToDto.builder().name(name == null || name.isEmpty() ? null : name);
        if (address != null) {
            shipTo.street(address.getStreet()).city(address.getCity()).state(address.getState())
                .country(address.getCountry()).zipCode(address.getZipCode());
        }
        return shipTo.build();
    }
}
