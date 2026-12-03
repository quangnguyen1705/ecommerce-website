package com.fredericknguyen.ecommerce.dao;
import com.fredericknguyen.ecommerce.entity.Customer;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.rest.core.annotation.RepositoryRestResource;
import java.util.Optional;

// Customer data must never be exported through generic REST repositories.
@RepositoryRestResource(exported = false)
public interface CustomerRepository extends JpaRepository<Customer, Long> {
    Optional<Customer> findByIdentityIssuerAndIdentitySubject(String issuer, String subject);
}
