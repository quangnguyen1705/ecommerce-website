package com.fredericknguyen.ecommerce.controller;
import com.fredericknguyen.ecommerce.dto.OrderHistoryResponse;
import com.fredericknguyen.ecommerce.service.OrderHistoryService;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.oauth2.jwt.Jwt;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.server.ResponseStatusException;
import org.springframework.http.HttpStatus;

@RestController
@RequestMapping("/api/orders")
public class OrderHistoryController {
    private final OrderHistoryService service;
    public OrderHistoryController(OrderHistoryService service) {
        this.service = service;
    }
    /**
     * Retrieve the authenticated customer's orders.
     */
    @GetMapping("/me")
    public OrderHistoryResponse getOrders(@AuthenticationPrincipal Jwt jwt,
        @RequestParam(defaultValue = "0") int page,
        @RequestParam(defaultValue = "10") int size) {
        // Use for excessive pagination.
        if (page < 0 || size < 1 || size > 50 || page > 100000) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Invalid pagination");
        }
        return service.getOrders(jwt.getIssuer().toString(), jwt.getSubject(), page, size);
    }
}
