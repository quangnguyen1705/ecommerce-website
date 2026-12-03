package com.fredericknguyen.ecommerce.service;
import com.fredericknguyen.ecommerce.dao.OrderRepository;
import com.fredericknguyen.ecommerce.dto.*;
import com.fredericknguyen.ecommerce.mapper.OrderHistoryMapper;
import com.fredericknguyen.ecommerce.entity.*;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Page;
import javax.persistence.EntityManager;
import java.util.*;
import java.util.stream.Collectors;

@Service
public class OrderHistoryServiceImpl implements OrderHistoryService {
    private final OrderRepository orders;
    private final EntityManager em;
    private final OrderHistoryMapper mapper;

    public OrderHistoryServiceImpl(OrderRepository orders, EntityManager em, OrderHistoryMapper mapper) {
        this.orders = orders;
        this.em = em;
        this.mapper = mapper;
    }

    @Override
    @Transactional(readOnly = true)
    public OrderHistoryResponse getOrders(String issuer, String subject, int page, int size) {
        Page<Order> result = orders
            .findByCustomerIdentityIssuerAndCustomerIdentitySubjectOrderByDateCreatedDescIdDesc(
                issuer, subject, PageRequest.of(page, size));
        // Batch-load catalog names. Purchased prices and images remain historical.
        Set<Long> ids = result.getContent().stream()
            .flatMap(o -> o.getOrderItems().stream()).map(OrderItem::getProductId)
            .filter(Objects::nonNull).collect(Collectors.toSet());
        Map<Long, String> names = new HashMap<>();
        if (!ids.isEmpty()) {
            em.createQuery("select p from Product p where p.id in :ids", Product.class)
                .setParameter("ids", ids).getResultList()
                .forEach(p -> names.put(p.getId(), p.getName()));
        }
        // Map inside the read-only transaction while order items are accessible.
        List<OrderHistoryDto> content = result.getContent().stream()
            .map(order -> mapper.toDto(order, names))
            .collect(Collectors.toList());
        return OrderHistoryResponse.builder()
            .content(content)
            .totalElements(result.getTotalElements())
            .totalPages(result.getTotalPages())
            .size(result.getSize())
            .number(result.getNumber())
            .build();
    }
}
