package com.fredericknguyen.ecommerce.service;

import com.fredericknguyen.ecommerce.currency.ExchangeRateService;
import com.fredericknguyen.ecommerce.dao.CustomerRepository;
import com.fredericknguyen.ecommerce.dto.Purchase;
import com.fredericknguyen.ecommerce.dto.PurchaseResponse;
import com.fredericknguyen.ecommerce.entity.*;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.mockito.ArgumentCaptor;

import javax.persistence.EntityManager;
import java.math.BigDecimal;
import java.util.Optional;
import java.util.Set;

import static org.assertj.core.api.Assertions.assertThat;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.*;

/** The order keeps the shopper's currency with the server's rate; runs without a database. */
class CheckoutServiceImplCurrencyTest {
    private CustomerRepository customers;
    private ExchangeRateService rates;
    private CheckoutServiceImpl checkout;

    @BeforeEach
    void setUp() {
        customers = mock(CustomerRepository.class);
        EntityManager em = mock(EntityManager.class);
        rates = mock(ExchangeRateService.class);
        when(customers.findByIdentityIssuerAndIdentitySubject(any(), any())).thenReturn(Optional.empty());
        Product mug = new Product();
        mug.setId(7L);
        mug.setActive(true);
        mug.setUnitPrice(new BigDecimal("18.99"));
        mug.setUnitsInStock(10);
        mug.setImageUrl("mug.png");
        when(em.find(Product.class, 7L)).thenReturn(mug);
        when(rates.rateFor("VND")).thenReturn(Optional.of(new BigDecimal("26345.5")));
        when(rates.rateFor("USD")).thenReturn(Optional.of(BigDecimal.ONE));
        when(rates.rateFor("KRW")).thenReturn(Optional.empty());
        checkout = new CheckoutServiceImpl(customers, em, rates);
    }

    private Purchase purchase(String currency, BigDecimal clientRate) {
        Customer customer = new Customer();
        customer.setFirstName("Lan");
        customer.setLastName("Nguyen");
        customer.setEmail("lan@example.com");
        Address address = new Address();
        address.setStreet("1 Le Loi");
        address.setCity("Hue");
        address.setState("Hue");
        address.setCountry("Vietnam");
        address.setZipCode("530000");
        Order order = new Order();
        order.setTotalPrice(new BigDecimal("37.98"));
        order.setTotalQuantity(2);
        order.setCurrency(currency);
        order.setExchangeRate(clientRate);
        OrderItem item = new OrderItem();
        item.setProductId(7L);
        item.setQuantity(2);
        item.setUnitPrice(new BigDecimal("18.99"));
        Purchase purchase = new Purchase();
        purchase.setCustomer(customer);
        purchase.setShippingAddress(address);
        purchase.setBillingAddress(address);
        purchase.setOrder(order);
        purchase.setOrderItems(Set.of(item));
        return purchase;
    }

    private Order savedOrder() {
        ArgumentCaptor<Customer> saved = ArgumentCaptor.forClass(Customer.class);
        verify(customers).saveAndFlush(saved.capture());
        return saved.getValue().getOrders().iterator().next();
    }

    @Test
    void recordsTheCurrencyWithTheServerRateNotTheClientRate() {
        PurchaseResponse response = checkout.placeOrder(purchase("vnd", new BigDecimal("1")), "issuer", "subject");
        Order order = savedOrder();
        assertThat(order.getCurrency()).isEqualTo("VND");
        assertThat(order.getExchangeRate()).isEqualByComparingTo("26345.5");
        assertThat(order.getTotalPrice()).isEqualByComparingTo("37.98");
        assertThat(response.getCurrency()).isEqualTo("VND");
        assertThat(response.getExchangeRate()).isEqualByComparingTo("26345.5");
    }

    @Test
    void fallsBackToUsdWithoutARateOrCurrency() {
        checkout.placeOrder(purchase("KRW", null), "issuer", "subject");
        assertThat(savedOrder().getCurrency()).isEqualTo("USD");
        reset(customers);
        when(customers.findByIdentityIssuerAndIdentitySubject(any(), any())).thenReturn(Optional.empty());
        PurchaseResponse response = checkout.placeOrder(purchase(null, null), "issuer", "subject");
        assertThat(savedOrder().getExchangeRate()).isEqualByComparingTo("1");
        assertThat(response.getCurrency()).isEqualTo("USD");
    }
}
