package com.fredericknguyen.ecommerce.dao;

import com.fredericknguyen.ecommerce.entity.Product;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.repository.query.Param;
import org.springframework.web.bind.annotation.CrossOrigin;

import java.math.BigDecimal;

/**
 * Catalog queries exposed under /api/products/search.
 * Every paged method also accepts Spring Data's sort parameter, e.g. sort=unitPrice,asc.
 */
@CrossOrigin("http://localhost:4200")
public interface ProductRepository extends JpaRepository<Product, Long> {
    Page<Product> findByCategoryId(@Param("id") Long id, Pageable pageable );
    Page<Product> findByNameContaining(@Param("name") String name, Pageable pageable);

    // Price filter (v2.0): minPrice and maxPrice are inclusive.
    Page<Product> findByUnitPriceBetween(@Param("minPrice") BigDecimal minPrice,
                                         @Param("maxPrice") BigDecimal maxPrice,
                                         Pageable pageable);
    Page<Product> findByCategoryIdAndUnitPriceBetween(@Param("id") Long id,
                                                      @Param("minPrice") BigDecimal minPrice,
                                                      @Param("maxPrice") BigDecimal maxPrice,
                                                      Pageable pageable);
    Page<Product> findByNameContainingAndUnitPriceBetween(@Param("name") String name,
                                                          @Param("minPrice") BigDecimal minPrice,
                                                          @Param("maxPrice") BigDecimal maxPrice,
                                                          Pageable pageable);

}
