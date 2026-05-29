package ch.unbored.service;

import com.fasterxml.jackson.databind.JsonNode;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import org.springframework.web.reactive.function.client.WebClient;

@Service
public class MapsService {

    private final WebClient webClient;

    @Value("${google.maps.api.key}")
    private String apiKey;

    public MapsService() {
        this.webClient = WebClient.create("https://maps.googleapis.com");
    }

    /**
     * Returns [lat, lng] for the given location name, or [0, 0] if geocoding fails.
     */
    public double[] geocode(String locationName) {
        try {
            JsonNode response = webClient.get()
                    .uri(uriBuilder -> uriBuilder
                            .path("/maps/api/geocode/json")
                            .queryParam("address", locationName)
                            .queryParam("key", apiKey)
                            .build())
                    .retrieve()
                    .bodyToMono(JsonNode.class)
                    .block();

            if (response != null && "OK".equals(response.path("status").asText())) {
                JsonNode location = response.path("results").get(0)
                        .path("geometry").path("location");
                return new double[]{
                        location.path("lat").asDouble(),
                        location.path("lng").asDouble()
                };
            }
        } catch (Exception ignored) {}

        return new double[]{0, 0};
    }
}
