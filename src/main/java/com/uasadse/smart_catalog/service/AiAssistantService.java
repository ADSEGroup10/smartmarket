package com.uasadse.smart_catalog.service;

import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;

import org.springframework.ai.chat.model.ChatModel;
import org.springframework.ai.chat.prompt.Prompt;
import org.springframework.ai.chat.prompt.PromptTemplate;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.web.server.ResponseStatusException;

import com.uasadse.smart_catalog.model.Product;
import com.uasadse.smart_catalog.model.SearchLog;
import com.uasadse.smart_catalog.repository.ProductRepository;
import com.uasadse.smart_catalog.repository.SearchLogRepository;

@Service
public class AiAssistantService {

    private final ProductRepository productRepository;
    private final SearchLogRepository searchLogRepository;
    private final ChatModel chatModel;

    public AiAssistantService(ProductRepository productRepository,
                              SearchLogRepository searchLogRepository,
                              ChatModel chatModel) {
        this.productRepository = productRepository;
        this.searchLogRepository = searchLogRepository;
        this.chatModel = chatModel;
    }

    public String recommendProducts(String userQuery) {
        if (userQuery == null || userQuery.isBlank()) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Query wajib diisi.");
        }

        List<Product> products = productRepository.findAll();
        String catalogText = products.stream()
                .map(p -> String.format("- %s (Kategori: %s, Harga: Rp%d, Spek: %s)",
                        p.getName(),
                        p.getCategory() != null ? p.getCategory().getName() : "-",
                        p.getPrice(),
                        p.getSpecs()))
                .collect(Collectors.joining("\n"));

        String template = """
                Anda adalah asisten belanja toko elektronik yang ramah dan akurat.
                Berikut adalah daftar produk yang tersedia di katalog toko kami saat ini:
                {catalog}

                Pertanyaan/Kebutuhan Pembeli: {query}

                Instruksi:
                1. Rekomendasikan produk yang paling sesuai HANYA dari daftar katalog di atas.
                2. Sertakan alasan singkat berdasarkan harga dan spesifikasinya.
                3. Jika tidak ada produk yang cocok dengan kriteria pembeli, sampaikan dengan jujur.
                4. Jawab dalam bahasa Indonesia yang ringkas dan jelas.
                """;

        PromptTemplate promptTemplate = new PromptTemplate(template);
        Prompt prompt = promptTemplate.create(Map.of(
                "catalog", catalogText.isEmpty() ? "Katalog sedang kosong." : catalogText,
                "query", userQuery
        ));

        String aiResponse;
        try {
            var response = chatModel.call(prompt);
            if (response == null || response.getResult() == null || response.getResult().getOutput() == null) {
                throw new ResponseStatusException(HttpStatus.INTERNAL_SERVER_ERROR, "Rekomendasi gagal dibuat.");
            }
            aiResponse = response.getResult().getOutput().getText();
        } catch (ResponseStatusException e) {
            throw e;
            
        } catch (Exception e) {
            e.printStackTrace();
            throw new ResponseStatusException(HttpStatus.INTERNAL_SERVER_ERROR, "Rekomendasi gagal dibuat.");
        }
        
        // Simpan riwayat ke database melalui Hibernate
        SearchLog log = new SearchLog(userQuery, aiResponse);
        searchLogRepository.save(log);

        return aiResponse;
    }

    public List<SearchLog> getSearchLogs() {
        return searchLogRepository.findAll();
    }
}