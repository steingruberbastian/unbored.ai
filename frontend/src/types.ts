export interface WeatherData {
  description: string;
  tempCelsius: number;
  suitableForOutdoor: boolean;
  forecastAvailable: boolean;
}

export interface Activity {
  time: string;
  title: string;
  description: string;
  locationName: string;
  lat: number;
  lng: number;
  durationMinutes: number;
  type: "outdoor" | "indoor" | "food" | "culture" | "sport" | "relaxation";
}

export interface DayPlan {
  weather: WeatherData;
  activities: Activity[];
}

export interface PlanRequest {
  city: string;
  date: string;
  interests: string[];
  freeText: string;
}

export const INTEREST_TAGS = [
  { id: "outdoor", label: "Outdoor" },
  { id: "culture", label: "Culture" },
  { id: "food", label: "Food & Drink" },
  { id: "sport", label: "Sport" },
  { id: "relaxation", label: "Relaxation" },
  { id: "shopping", label: "Shopping" },
  { id: "nightlife", label: "Nightlife" },
  { id: "nature", label: "Nature" },
];

export const TYPE_COLORS: Record<string, string> = {
  outdoor: "#4caf50",
  indoor: "#2196f3",
  food: "#ff9800",
  culture: "#9c27b0",
  sport: "#f44336",
  relaxation: "#00bcd4",
};
