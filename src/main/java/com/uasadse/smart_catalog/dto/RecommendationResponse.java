package com.uasadse.smart_catalog.dto;

public class RecommendationResponse {
    private String query;
    private String recommendation;

    public RecommendationResponse(String query, String recommendation) {
        this.query = query;
        this.recommendation = recommendation;
    }

    public String getQuery() { return query; }
    public void setQuery(String query) { this.query = query; }
    public String getRecommendation() { return recommendation; }
    public void setRecommendation(String recommendation) { this.recommendation = recommendation; }
}