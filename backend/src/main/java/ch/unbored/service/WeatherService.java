package ch.unbored.service;

import ch.unbored.model.WeatherData;
import com.fasterxml.jackson.databind.JsonNode;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import org.springframework.web.reactive.function.client.WebClient;

@Service
public class WeatherService {

    private final WebClient webClient;

    @Value("${openweathermap.api.key}")
    private String apiKey;

    public WeatherService() {
        this.webClient = WebClient.create("https://api.openweathermap.org");
    }

    public WeatherData getWeather(String city, String date) {
        // Strip country suffix added by autocomplete (e.g. "Zurich, Switzerland" → "Zurich")
        String cityName = city.contains(",") ? city.substring(0, city.indexOf(",")).trim() : city.trim();
        try {
            JsonNode response = webClient.get()
                    .uri(uriBuilder -> uriBuilder
                            .path("/data/2.5/forecast")
                            .queryParam("q", cityName)
                            .queryParam("appid", apiKey)
                            .queryParam("units", "metric")
                            .queryParam("cnt", "40")
                            .build())
                    .retrieve()
                    .bodyToMono(JsonNode.class)
                    .block();

            if (response == null || !response.has("list")) {
                return fallbackWeather();
            }

            // Find forecast entry closest to noon on the requested date
            JsonNode list = response.get("list");
            JsonNode best = null;
            for (JsonNode entry : list) {
                String dtTxt = entry.get("dt_txt").asText();
                if (dtTxt.startsWith(date)) {
                    if (dtTxt.contains("12:00") || best == null) {
                        best = entry;
                    }
                }
            }

            if (best == null) {
                // Date is outside the 5-day forecast window
                return noForecastWeather();
            }

            double temp = best.path("main").path("temp").asDouble();
            String description = best.path("weather").get(0).path("description").asText("clear sky");
            String main = best.path("weather").get(0).path("main").asText("Clear");
            boolean outdoor = !main.equalsIgnoreCase("Rain")
                    && !main.equalsIgnoreCase("Snow")
                    && !main.equalsIgnoreCase("Thunderstorm")
                    && temp > 5;

            return new WeatherData(description, Math.round(temp * 10.0) / 10.0, outdoor, true);

        } catch (Exception e) {
            return fallbackWeather();
        }
    }

    private WeatherData noForecastWeather() {
        return new WeatherData("No forecast available (>5 days)", 0.0, true, false);
    }

    private WeatherData fallbackWeather() {
        return new WeatherData("Weather data unavailable", 0.0, true, true);
    }
}
