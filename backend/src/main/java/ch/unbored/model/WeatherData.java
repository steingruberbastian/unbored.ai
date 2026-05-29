package ch.unbored.model;

public record WeatherData(
        String description,
        double tempCelsius,
        boolean suitableForOutdoor,
        boolean forecastAvailable
) {}
