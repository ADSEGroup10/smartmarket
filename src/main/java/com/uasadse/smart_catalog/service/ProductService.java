package com.uasadse.smart_catalog.service;

import com.uasadse.smart_catalog.dto.ProductRequest;
import com.uasadse.smart_catalog.model.Category;
import com.uasadse.smart_catalog.model.Product;
import com.uasadse.smart_catalog.repository.CategoryRepository;
import com.uasadse.smart_catalog.repository.ProductRepository;
import org.springframework.ai.chat.model.ChatModel;
import org.springframework.ai.chat.prompt.Prompt;
import org.springframework.ai.chat.prompt.PromptTemplate;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.web.server.ResponseStatusException;

import java.util.List;
import java.util.Map;

@Service
public class ProductService {

    private final ProductRepository productRepository;
    private final CategoryRepository categoryRepository;
    private final ChatModel chatModel;

    public ProductService(ProductRepository productRepository,
                          CategoryRepository categoryRepository,
                          ChatModel chatModel) {
        this.productRepository = productRepository;
        this.categoryRepository = categoryRepository;
        this.chatModel = chatModel;
    }

    public List<Product> getAllProducts() {
        return productRepository.findAll();
    }

    public Product createProductWithAiDescription(ProductRequest req) {
        // Validasi input sesuai API Contract (400 Bad Request)
        if (req.getName() == null || req.getName().isBlank()) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Field name wajib diisi.");
        }
        if (req.getPrice() == null || req.getPrice() < 0) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Field price wajib diisi dengan nilai valid.");
        }
        if (req.getCategoryId() == null) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Field categoryId wajib diisi.");
        }
        if (req.getSpecs() != null && req.getSpecs().length() > 1000) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Field specs maksimal 1000 karakter.");
        }

        // Cari kategori (404 Not Found jika tidak ada)
        Category category = categoryRepository.findById(req.getCategoryId())
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND, "Kategori dengan ID " + req.getCategoryId() + " tidak ditemukan."));

        // Generate deskripsi pemasaran via Spring AI PromptTemplate
        String template = """
                Buatkan deskripsi pemasaran yang singkat, menarik, dan profesional dalam bahasa Indonesia (maksimal 2-3 kalimat) untuk produk berikut:
                Nama Produk: {name}
                Spesifikasi: {specs}
                Langsung berikan teks deskripsinya saja tanpa kata pengantar.
                """;

        PromptTemplate promptTemplate = new PromptTemplate(template);
        Prompt prompt = promptTemplate.create(Map.of(
                "name", req.getName(),
                "specs", req.getSpecs() != null ? req.getSpecs() : "-"
        ));

        String aiDescription;
        try {
            var response = chatModel.call(prompt);
            if (response == null || response.getResult() == null || response.getResult().getOutput() == null) {
                throw new ResponseStatusException(HttpStatus.INTERNAL_SERVER_ERROR, "Produk gagal dibuat.");
            }
            aiDescription = response.getResult().getOutput().getText();
        } catch (ResponseStatusException e) {
            throw e;
        } catch (Exception e) {
            throw new ResponseStatusException(HttpStatus.INTERNAL_SERVER_ERROR, "Produk gagal dibuat.", e);
        }
        
        Product product = new Product();
        product.setName(req.getName());
        product.setPrice(req.getPrice());
        product.setSpecs(req.getSpecs());
        product.setAiGeneratedDescription(aiDescription);
        product.setCategory(category);

        return productRepository.save(product);
    }
}