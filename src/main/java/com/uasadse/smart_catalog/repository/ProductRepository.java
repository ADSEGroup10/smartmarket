package com.uasadse.smart_catalog.repository;

import com.uasadse.smart_catalog.model.Product;
import org.springframework.data.jpa.repository.JpaRepository;

public interface ProductRepository extends JpaRepository<Product, Long> {}