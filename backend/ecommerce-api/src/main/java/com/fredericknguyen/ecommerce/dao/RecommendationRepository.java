package com.fredericknguyen.ecommerce.dao;

import com.fredericknguyen.ecommerce.entity.Product;
import org.springframework.data.repository.Repository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.data.rest.core.annotation.RepositoryRestResource;
import java.util.List;
import java.util.Optional;

/** Internal read-only queries; never expose raw sales data through Data REST. */
@RepositoryRestResource(exported = false)
public interface RecommendationRepository extends Repository<Product, Long> {
    /** Find the active product currently viewed by the shopper. */
    @Query("select p from Product p join fetch p.category where p.id = :id and p.active = true")
    Optional<Product> findSource(@Param("id") Long id);

    /** Load eligible catalog candidates and their categories in one query. */
    @Query("select p from Product p join fetch p.category where p.active = true " +
           "and p.unitsInStock > 0 and p.unitPrice >= 0 and p.id <> :id")
    List<Product> findCandidates(@Param("id") Long id);

    /** Load all eligible catalog products for global best-seller ranking. */
    @Query("select p from Product p join fetch p.category where p.active = true " +
           "and p.unitsInStock > 0 and p.unitPrice >= 0")
    List<Product> findPopularCandidates();

    /** Aggregate positive quantities for accepted order statuses only. */
    @Query("select i.productId as productId, sum(i.quantity) as unitsSold " +
           "from OrderItem i where i.productId in :ids and i.quantity > 0 " +
           "and i.order.status in :statuses group by i.productId")
    List<SalesCount> findSales(@Param("ids") List<Long> ids,
                               @Param("statuses") List<String> statuses);

    /** Internal projection avoids returning customer or order identifiers. */
    interface SalesCount {
        Long getProductId();
        Long getUnitsSold();
    }
}
