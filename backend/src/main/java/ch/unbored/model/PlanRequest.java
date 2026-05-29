package ch.unbored.model;

import java.util.List;

public record PlanRequest(
        String city,
        String date,
        List<String> interests,
        String freeText
) {}
