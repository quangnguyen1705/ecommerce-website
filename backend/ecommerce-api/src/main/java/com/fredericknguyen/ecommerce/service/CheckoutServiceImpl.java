package com.fredericknguyen.ecommerce.service;
import com.fredericknguyen.ecommerce.currency.ExchangeRateService;
import com.fredericknguyen.ecommerce.dao.CustomerRepository;
import com.fredericknguyen.ecommerce.dto.Purchase;
import com.fredericknguyen.ecommerce.dto.PurchaseResponse;
import com.fredericknguyen.ecommerce.entity.*;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;
import org.springframework.http.HttpStatus;
import javax.persistence.EntityManager;
import java.math.BigDecimal;
import java.util.*;

@Service
public class CheckoutServiceImpl implements CheckoutService {
    private final CustomerRepository customers;
    private final EntityManager em;
    private final ExchangeRateService exchangeRates;
    public CheckoutServiceImpl(CustomerRepository customers, EntityManager em, ExchangeRateService exchangeRates) {
        this.customers = customers;
        this.em = em;
        this.exchangeRates = exchangeRates;
    }

    @Override
    @Transactional
    public PurchaseResponse placeOrder(Purchase purchase, String issuer, String subject) {
        if (purchase == null || purchase.getCustomer() == null || purchase.getOrder() == null ||
            purchase.getOrderItems() == null || purchase.getOrderItems().isEmpty()) {
            throw badRequest("Incomplete purchase");
        }
        Customer input = purchase.getCustomer();
        // Never merge a customer selected by request ID or email.
        Customer customer = customers.findByIdentityIssuerAndIdentitySubject(issuer, subject)
            .orElseGet(() -> {
                Customer c = new Customer();
                c.setIdentityIssuer(issuer);
                c.setIdentitySubject(subject);
                return c;
            });
        // Contact information is not an authentication credential.
        customer.setFirstName(required(input.getFirstName()));
        customer.setLastName(required(input.getLastName()));
        customer.setEmail(requiredEmail(input.getEmail()));
        Order order = new Order();
        order.setOrderTrackingNumber(UUID.randomUUID().toString());
        order.setStatus("PLACED");
        order.setBillingAddress(copyAddress(purchase.getBillingAddress()));
        order.setShippingAddress(copyAddress(purchase.getShippingAddress()));
        BigDecimal total = BigDecimal.ZERO;
        int quantity = 0;
        Set<Long> seen = new HashSet<>();
        for (OrderItem inputItem : purchase.getOrderItems()) {
            if (inputItem == null || inputItem.getProductId() == null || inputItem.getProductId() <= 0 ||
                inputItem.getQuantity() <= 0 || !seen.add(inputItem.getProductId())) {
                throw badRequest("Invalid or duplicate product");
            }
            Product product = em.find(Product.class, inputItem.getProductId());
            if (product == null || !product.isActive() || product.getUnitPrice() == null ||
                product.getUnitPrice().signum() < 0 || inputItem.getQuantity() > product.getUnitsInStock()) {
                throw new ResponseStatusException(HttpStatus.CONFLICT, "Product unavailable");
            }
            if (inputItem.getUnitPrice() == null || product.getUnitPrice().compareTo(inputItem.getUnitPrice()) != 0) {
                throw new ResponseStatusException(HttpStatus.CONFLICT, "Product price changed");
            }
            OrderItem item = new OrderItem();
            item.setProductId(product.getId());
            item.setQuantity(inputItem.getQuantity());
            item.setUnitPrice(product.getUnitPrice());
            item.setImageUrl(product.getImageUrl());
            order.add(item);
            total = total.add(item.getUnitPrice().multiply(BigDecimal.valueOf(item.getQuantity())));
            try { quantity = Math.addExact(quantity, item.getQuantity()); }
            catch (ArithmeticException ex) { throw badRequest("Quantity overflow"); }
        }
        if (purchase.getOrder().getTotalPrice() == null || total.compareTo(purchase.getOrder().getTotalPrice()) != 0 ||
            quantity != purchase.getOrder().getTotalQuantity()) {
            throw new ResponseStatusException(HttpStatus.CONFLICT, "Order total changed");
        }
        order.setTotalPrice(total);
        order.setTotalQuantity(quantity);
        recordCurrency(order, purchase.getOrder().getCurrency());
        customer.add(order);
        customers.saveAndFlush(customer);
        return new PurchaseResponse(order.getOrderTrackingNumber(), order.getCurrency(), order.getExchangeRate());
    }

    /**
     * Keep the currency the shopper saw with the server's own rate for it (never a client rate).
     * Unknown currencies, or one without a rate right now, are recorded as USD.
     */
    private void recordCurrency(Order order, String requested) {
        String code = requested == null ? ExchangeRateService.BASE : requested.trim().toUpperCase(Locale.ROOT);
        BigDecimal rate = exchangeRates.rateFor(code).orElse(null);
        if (rate == null) { code = ExchangeRateService.BASE; rate = BigDecimal.ONE; }
        order.setCurrency(code);
        order.setExchangeRate(rate);
    }

    private Address copyAddress(Address source) {
        if (source == null) throw badRequest("Address required");
        Address address = new Address();
        address.setStreet(required(source.getStreet()));
        address.setCity(required(source.getCity()));
        address.setState(required(source.getState()));
        address.setCountry(required(source.getCountry()));
        address.setZipCode(required(source.getZipCode()));
        return address;
    }
    private String required(String value) {
        if (value == null || value.trim().isEmpty() || value.length() > 255) throw badRequest("Invalid contact or address");
        return value.trim();
    }
    /** Same rule as the checkout form: something@domain.tld in plain ASCII (no accents), no spaces, at most 254 characters. */
    private static final java.util.regex.Pattern EMAIL = java.util.regex.Pattern.compile("^[!-?A-~]+@[!-?A-~]+\\.[!-?A-~]{2,}$");
    private String requiredEmail(String value) {
        String email = required(value);
        if (email.length() > 254 || !EMAIL.matcher(email).matches()) throw badRequest("Invalid contact or address");
        return email;
    }
    private ResponseStatusException badRequest(String message) {
        return new ResponseStatusException(HttpStatus.BAD_REQUEST, message);
    }
}
