package com.fredericknguyen.ecommerce.service;
import com.fredericknguyen.ecommerce.dto.OrderHistoryResponse;

public interface OrderHistoryService {
    OrderHistoryResponse getOrders(String issuer, String subject, int page, int size);
}
