package ch.unbored.service;

import ch.unbored.model.Activity;
import ch.unbored.model.DayPlan;
import ch.unbored.model.PlanRequest;
import ch.unbored.model.WeatherData;
import com.fasterxml.jackson.databind.JsonNode;
import org.springframework.stereotype.Service;

import java.util.ArrayList;
import java.util.List;

@Service
public class PlanService {

    private final WeatherService weatherService;
    private final AiService aiService;
    private final MapsService mapsService;

    public PlanService(WeatherService weatherService, AiService aiService, MapsService mapsService) {
        this.weatherService = weatherService;
        this.aiService = aiService;
        this.mapsService = mapsService;
    }

    public DayPlan generatePlan(PlanRequest request) {
        WeatherData weather = weatherService.getWeather(request.city(), request.date());

        JsonNode aiResponse = aiService.generateActivities(
                request.city(), request.date(), weather,
                request.interests(), request.freeText()
        );

        List<Activity> activities = new ArrayList<>();
        for (JsonNode node : aiResponse.path("activities")) {
            String locationName = node.path("locationName").asText();
            double[] coords = mapsService.geocode(locationName);

            activities.add(new Activity(
                    node.path("time").asText(),
                    node.path("title").asText(),
                    node.path("description").asText(),
                    locationName,
                    coords[0],
                    coords[1],
                    node.path("durationMinutes").asInt(60),
                    node.path("type").asText("indoor")
            ));
        }

        return new DayPlan(weather, activities);
    }
}
