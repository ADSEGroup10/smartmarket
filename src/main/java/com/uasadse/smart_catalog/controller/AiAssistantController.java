package com.uasadse.smart_catalog.controller;

import com.uasadse.smart_catalog.dto.RecommendationResponse;
import com.uasadse.smart_catalog.model.SearchLog;
import com.uasadse.smart_catalog.service.AiAssistantService;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/ai")
public class AiAssistantController {

    private final AiAssistantService aiAssistantService;

    public AiAssistantController(AiAssistantService aiAssistantService) {
        this.aiAssistantService = aiAssistantService;
    }

    @GetMapping("/recommend")
    public ResponseEntity<RecommendationResponse> recommend(
            @RequestParam(required = false) String query) {
        String result = aiAssistantService.recommendProducts(query);
        return ResponseEntity.ok(new RecommendationResponse(query, result));
    }

    @GetMapping("/logs")
    public ResponseEntity<List<SearchLog>> getLogs() {
        return ResponseEntity.ok(aiAssistantService.getSearchLogs());
    }
}