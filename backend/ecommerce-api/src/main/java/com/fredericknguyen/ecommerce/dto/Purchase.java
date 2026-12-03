package com.fredericknguyen.ecommerce.dto;

import com.fredericknguyen.ecommerce.entity.Address;
import com.fredericknguyen.ecommerce.entity.Customer;
import com.fredericknguyen.ecommerce.entity.Order;
import com.fredericknguyen.ecommerce.entity.OrderItem;
import lombok.Data;

import java.util.Set;

@Data
public class Purchase {

    private Customer customer;
    private Address shippingAddress;
    private Address billingAddress;
    private Order order;
    private Set<OrderItem> orderItems;

}
