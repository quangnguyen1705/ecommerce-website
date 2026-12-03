package com.fredericknguyen.ecommerce.dto;

import lombok.Getter;
import lombok.Setter;
import lombok.Builder;
import lombok.NoArgsConstructor;
import lombok.AllArgsConstructor;
import java.util.List;
import java.util.ArrayList;

/** Stable pagination contract for the Angular client. */
@Getter
@Setter
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class OrderHistoryResponse {
    @Builder.Default
    private List<OrderHistoryDto> content = new ArrayList<>();
    private long totalElements;
    private int totalPages;
    private int size;
    private int number;
}
