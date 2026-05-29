import type { WeatherData } from "../types";
import "./WeatherBadge.css";

interface Props {
  weather: WeatherData;
}

export function WeatherBadge({ weather }: Props) {
  if (!weather.forecastAvailable) {
    return (
      <div className="weather-badge weather-badge--unavailable">
        <span className="weather-icon">📅</span>
        <span className="weather-desc">No forecast available for this date (max. 5 days ahead)</span>
      </div>
    );
  }

  return (
    <div className="weather-badge">
      <span className="weather-icon">{weather.suitableForOutdoor ? "☀️" : "🌧️"}</span>
      <span className="weather-temp">{weather.tempCelsius}°C</span>
      <span className="weather-desc">{weather.description}</span>
    </div>
  );
}
