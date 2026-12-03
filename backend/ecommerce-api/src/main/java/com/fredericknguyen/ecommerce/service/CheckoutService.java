package com.fredericknguyen.ecommerce.service;
import com.fredericknguyen.ecommerce.dto.Purchase;
import com.fredericknguyen.ecommerce.dto.PurchaseResponse;

public interface CheckoutService {
    PurchaseResponse placeOrder(Purchase purchase, String issuer, String subject);
}
