package com.fredericknguyen.ecommerce.service;

import com.fredericknguyen.ecommerce.currency.ExchangeRateService;
import com.fredericknguyen.ecommerce.dao.CustomerRepository;
import com.fredericknguyen.ecommerce.dto.Purchase;
import com.fredericknguyen.ecommerce.entity.*;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.mockito.ArgumentCaptor;
import org.springframework.web.server.ResponseStatusException;

import javax.persistence.EntityManager;
import java.math.BigDecimal;
import java.util.Optional;
import java.util.Set;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.*;

/** Contact and address text with special characters; runs without a database. */
class CheckoutServiceImplInputTest {
    private CustomerRepository customers;
    private CheckoutServiceImpl checkout;

    @BeforeEach
    void setUp() {
        customers = mock(CustomerRepository.class);
        EntityManager em = mock(EntityManager.class);
        ExchangeRateService rates = mock(ExchangeRateService.class);
        when(customers.findByIdentityIssuerAndIdentitySubject(any(), any())).thenReturn(Optional.empty());
        Product mug = new Product();
        mug.setId(7L);
        mug.setActive(true);
        mug.setUnitPrice(new BigDecimal("18.99"));
        mug.setUnitsInStock(10);
        mug.setImageUrl("mug.png");
        when(em.find(Product.class, 7L)).thenReturn(mug);
        when(rates.rateFor(any())).thenReturn(Optional.of(BigDecimal.ONE));
        checkout = new CheckoutServiceImpl(customers, em, rates);
    }

    private Purchase purchase(String firstName, String lastName, String email, String street, String city) {
        Customer customer = new Customer();
        customer.setFirstName(firstName);
        customer.setLastName(lastName);
        customer.setEmail(email);
        Address address = new Address();
        address.setStreet(street);
        address.setCity(city);
        address.setState("Hồ Chí Minh");
        address.setCountry("Vietnam");
        address.setZipCode("700000");
        Order order = new Order();
        order.setTotalPrice(new BigDecimal("18.99"));
        order.setTotalQuantity(1);
        OrderItem item = new OrderItem();
        item.setProductId(7L);
        item.setQuantity(1);
        item.setUnitPrice(new BigDecimal("18.99"));
        Purchase purchase = new Purchase();
        purchase.setCustomer(customer);
        purchase.setShippingAddress(address);
        purchase.setBillingAddress(address);
        purchase.setOrder(order);
        purchase.setOrderItems(Set.of(item));
        return purchase;
    }

    private Customer savedCustomer() {
        ArgumentCaptor<Customer> saved = ArgumentCaptor.forClass(Customer.class);
        verify(customers).saveAndFlush(saved.capture());
        return saved.getValue();
    }

    @Test
    void keepsAccentsQuotesEmojiAndMarkupExactlyAsTyped() {
        String street = "12/3 Đường Lê Lợi, \"Tầng 4\" #4B & <b>x</b>";
        checkout.placeOrder(purchase("  Nguyễn Văn ", "O'Brien-Ánh 😀", "nguyen.van+test@example.com", street, "L'Haÿ-les-Roses"), "issuer", "subject");
        Customer customer = savedCustomer();
        assertThat(customer.getFirstName()).isEqualTo("Nguyễn Văn");
        assertThat(customer.getLastName()).isEqualTo("O'Brien-Ánh 😀");
        assertThat(customer.getEmail()).isEqualTo("nguyen.van+test@example.com");
        Order order = customer.getOrders().iterator().next();
        assertThat(order.getShippingAddress().getStreet()).isEqualTo(street);
        assertThat(order.getShippingAddress().getCity()).isEqualTo("L'Haÿ-les-Roses");
    }

    @Test
    void rejectsAnEmailWithoutADotInTheDomainOrWithAccents() {
        for (String email : new String[] {"a@b", "not-an-email", "a b@example.com", "@example.com", "nguyễn@example.com", "test@例え.jp"}) {
            assertThatThrownBy(() -> checkout.placeOrder(purchase("Lan", "Nguyen", email, "1 Le Loi", "Hue"), "issuer", "subject"))
                .as(email).isInstanceOf(ResponseStatusException.class);
        }
        verify(customers, never()).saveAndFlush(any());
    }

    @Test
    void rejectsBlankOrTooLongText() {
        assertThatThrownBy(() -> checkout.placeOrder(purchase("   ", "Nguyen", "lan@example.com", "1 Le Loi", "Hue"), "issuer", "subject"))
            .isInstanceOf(ResponseStatusException.class);
        assertThatThrownBy(() -> checkout.placeOrder(purchase("Lan", "Nguyen", "lan@example.com", "x".repeat(256), "Hue"), "issuer", "subject"))
            .isInstanceOf(ResponseStatusException.class);
    }
}
