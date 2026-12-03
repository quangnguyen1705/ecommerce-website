package com.fredericknguyen.ecommerce.controller;
import com.fredericknguyen.ecommerce.dto.Purchase;
import com.fredericknguyen.ecommerce.dto.PurchaseResponse;
import com.fredericknguyen.ecommerce.service.CheckoutService;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.oauth2.jwt.Jwt;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/checkout")
public class CheckoutController {
    private final CheckoutService checkoutService;
    public CheckoutController(CheckoutService checkoutService) { this.checkoutService = checkoutService; }
    @PostMapping("/purchase")
    public PurchaseResponse placeOrder(@RequestBody Purchase purchase, @AuthenticationPrincipal Jwt jwt) {
        return checkoutService.placeOrder(purchase, jwt.getIssuer().toString(), jwt.getSubject());
    }
}
