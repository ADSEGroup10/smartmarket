package com.uasadse.smart_catalog.repository;

import com.uasadse.smart_catalog.model.SearchLog;
import org.springframework.data.jpa.repository.JpaRepository;

public interface SearchLogRepository extends JpaRepository<SearchLog, Long> {}