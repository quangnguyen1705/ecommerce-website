package com.fredericknguyen.ecommerce.mapper;

import com.fredericknguyen.ecommerce.dto.ShipToDto;
import com.fredericknguyen.ecommerce.entity.Address;
import com.fredericknguyen.ecommerce.entity.Customer;
import com.fredericknguyen.ecommerce.entity.Order;
import org.junit.jupiter.api.Test;

import java.util.Map;

import static org.assertj.core.api.Assertions.assertThat;

class OrderHistoryMapperTest {
    private final OrderHistoryMapper mapper = new OrderHistoryMapper();

    @Test
    void includesRecipientAndShippingAddress() {
        Customer customer = new Customer();
        customer.setFirstName(" Đặng ");
        customer.setLastName("Quang");
        Address address = new Address();
        address.setStreet("12 Lê Lợi");
        address.setCity("Huế");
        address.setState("Thừa Thiên Huế");
        address.setCountry("Vietnam");
        address.setZipCode("530000");
        Order order = new Order();
        order.setCustomer(customer);
        order.setShippingAddress(address);

        ShipToDto shipTo = mapper.toDto(order, Map.of()).getShipTo();

        assertThat(shipTo.getName()).isEqualTo("Đặng Quang");
        assertThat(shipTo.getStreet()).isEqualTo("12 Lê Lợi");
        assertThat(shipTo.getCity()).isEqualTo("Huế");
        assertThat(shipTo.getCountry()).isEqualTo("Vietnam");
        assertThat(shipTo.getZipCode()).isEqualTo("530000");
    }

    @Test
    void leavesShipToOutWhenTheOrderHasNoRecipient() {
        assertThat(mapper.toDto(new Order(), Map.of()).getShipTo()).isNull();
    }
}
