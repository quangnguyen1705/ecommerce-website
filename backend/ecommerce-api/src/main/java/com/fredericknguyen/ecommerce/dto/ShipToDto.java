package com.fredericknguyen.ecommerce.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

/** Who an order was shipped to, shown only to the order's own customer. */
@Getter
@Setter
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class ShipToDto {
    private String name;
    private String street;
    private String city;
    private String state;
    private String country;
    private String zipCode;
}
