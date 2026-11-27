package com.uasadse.smart_catalog.controller;

import com.uasadse.smart_catalog.dto.ProductRequest;
import com.uasadse.smart_catalog.model.Product;
import com.uasadse.smart_catalog.service.ProductService;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/products")
public class ProductController {

    private final ProductService productService;

    public ProductController(ProductService productService) {
        this.productService = productService;
    }

    @GetMapping
    public ResponseEntity<List<Product>> getAllProducts() {
        return ResponseEntity.ok(productService.getAllProducts());
    }

    @PostMapping
    public ResponseEntity<Product> createProduct(@RequestBody ProductRequest req) {
        Product created = productService.createProductWithAiDescription(req);
        return ResponseEntity.status(HttpStatus.CREATED).body(created);
    }
}