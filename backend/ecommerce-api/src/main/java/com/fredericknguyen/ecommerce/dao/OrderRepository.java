package com.fredericknguyen.ecommerce.dao;
import com.fredericknguyen.ecommerce.entity.Order;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.rest.core.annotation.RepositoryRestResource;

@RepositoryRestResource(exported = false)
public interface OrderRepository extends JpaRepository<Order, Long> {
    // Scope the query to the authenticated owner; newest first, stable tie-breaker.
    Page<Order> findByCustomerIdentityIssuerAndCustomerIdentitySubjectOrderByDateCreatedDescIdDesc(
        String issuer, String subject, Pageable pageable);
}
