package ch.unbored.model;

public record Activity(
        String time,
        String title,
        String description,
        String locationName,
        double lat,
        double lng,
        int durationMinutes,
        String type
) {}
