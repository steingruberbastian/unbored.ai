package ch.unbored.model;

import java.util.List;

public record DayPlan(
        WeatherData weather,
        List<Activity> activities
) {}
