package com.uasadse.smart_catalog.repository;

import com.uasadse.smart_catalog.model.Category;
import org.springframework.data.jpa.repository.JpaRepository;

public interface CategoryRepository extends JpaRepository<Category, Long> {}