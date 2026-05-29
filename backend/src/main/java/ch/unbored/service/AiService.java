package ch.unbored.service;

import ch.unbored.model.WeatherData;
import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.fasterxml.jackson.databind.node.ArrayNode;
import com.fasterxml.jackson.databind.node.ObjectNode;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpHeaders;
import org.springframework.http.MediaType;
import org.springframework.stereotype.Service;
import org.springframework.web.reactive.function.client.WebClient;

import java.util.List;

@Service
public class AiService {

    private final WebClient webClient;
    private final ObjectMapper objectMapper = new ObjectMapper();

    @Value("${openai.api.key}")
    private String apiKey;

    private static final String SYSTEM_PROMPT = """
            You are a day planner assistant. Given weather conditions, user interests, and a city,
            create a personalized day plan with 4-6 activities.

            WEATHER RULES – follow strictly:
            - If suitableForOutdoor is false (rain, snow, storm, cold): do NOT suggest any outdoor
              activities such as walks, hikes, cycling, or parks. Choose only indoor alternatives.
            - If suitableForOutdoor is true: you may mix outdoor and indoor activities freely.
            - Always match the activity type field to the actual nature of the activity.

            Return ONLY valid JSON with this exact structure:
            {
              "activities": [
                {
                  "time": "09:00",
                  "title": "Activity title",
                  "description": "Short description of the activity",
                  "locationName": "Specific place name, City",
                  "durationMinutes": 120,
                  "type": "outdoor"
                }
              ]
            }
            Types must be one of: outdoor, indoor, food, culture, sport, relaxation.
            Times should be between 08:00 and 22:00. Activities should not overlap.
            Location names should be real, specific places that can be found on Google Maps.
            Always include the city name in each locationName.
            """;

    public AiService() {
        this.webClient = WebClient.create("https://api.openai.com");
    }

    public JsonNode generateActivities(String city, String date, WeatherData weather,
                                       List<String> interests, String freeText) {
        String userPrompt = buildUserPrompt(city, date, weather, interests, freeText);

        ObjectNode requestBody = objectMapper.createObjectNode();
        requestBody.put("model", "gpt-4o-mini");

        ObjectNode responseFormat = objectMapper.createObjectNode();
        responseFormat.put("type", "json_object");
        requestBody.set("response_format", responseFormat);

        ArrayNode messages = objectMapper.createArrayNode();

        ObjectNode systemMsg = objectMapper.createObjectNode();
        systemMsg.put("role", "system");
        systemMsg.put("content", SYSTEM_PROMPT);
        messages.add(systemMsg);

        ObjectNode userMsg = objectMapper.createObjectNode();
        userMsg.put("role", "user");
        userMsg.put("content", userPrompt);
        messages.add(userMsg);

        requestBody.set("messages", messages);

        JsonNode response = webClient.post()
                .uri("/v1/chat/completions")
                .header(HttpHeaders.AUTHORIZATION, "Bearer " + apiKey)
                .contentType(MediaType.APPLICATION_JSON)
                .bodyValue(requestBody)
                .retrieve()
                .onStatus(status -> !status.is2xxSuccessful(),
                        clientResponse -> clientResponse.bodyToMono(String.class)
                                .map(body -> new RuntimeException("OpenAI error " + clientResponse.statusCode() + ": " + body)))
                .bodyToMono(JsonNode.class)
                .block();

        String content = response
                .path("choices").get(0)
                .path("message").path("content").asText();

        try {
            return objectMapper.readTree(content);
        } catch (Exception e) {
            throw new RuntimeException("Failed to parse AI response: " + content, e);
        }
    }

    private String buildUserPrompt(String city, String date, WeatherData weather,
                                    List<String> interests, String freeText) {
        StringBuilder sb = new StringBuilder();
        sb.append("Create a day plan for ").append(date).append(" in ").append(city).append(".\n\n");
        sb.append("Weather: ").append(weather.description())
                .append(", ").append(weather.tempCelsius()).append("°C. ");
        if (!weather.forecastAvailable()) {
            sb.append("No weather forecast available for this date. Plan a balanced mix of indoor and outdoor activities.\n");
        } else if (weather.suitableForOutdoor()) {
            sb.append("Outdoor activities are suitable today.\n");
        } else {
            sb.append("suitableForOutdoor: false — do NOT suggest any outdoor activities (no walks, hikes, parks, cycling). Only indoor activities.\n");
        }
        sb.append("\nInterests: ").append(String.join(", ", interests)).append("\n");
        if (freeText != null && !freeText.isBlank()) {
            sb.append("Additional preferences: ").append(freeText).append("\n");
        }
        return sb.toString();
    }
}
