import { useState } from "react";
import { generatePlan } from "./api";
import { DayPlanTimeline } from "./components/DayPlanTimeline";
import { InterestSelector } from "./components/InterestSelector";
import { LocationInput } from "./components/LocationInput";
import { MapView } from "./components/MapView";
import { WeatherBadge } from "./components/WeatherBadge";
import type { DayPlan } from "./types";
import "./App.css";

const GOOGLE_MAPS_API_KEY = import.meta.env.VITE_GOOGLE_MAPS_API_KEY ?? "";

export default function App() {
  const [city, setCity] = useState("");
  const [date, setDate] = useState(new Date().toISOString().split("T")[0]);
  const [interests, setInterests] = useState<string[]>([]);
  const [freeText, setFreeText] = useState("");
  const [plan, setPlan] = useState<DayPlan | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [activeIndex, setActiveIndex] = useState<number | null>(null);

  function toggleInterest(id: string) {
    setInterests((prev) =>
      prev.includes(id) ? prev.filter((i) => i !== id) : [...prev, id]
    );
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!city.trim()) {
      setError("Please enter a city.");
      return;
    }
    if (interests.length === 0) {
      setError("Please select at least one interest.");
      return;
    }
    setError(null);
    setLoading(true);
    setPlan(null);
    try {
      const result = await generatePlan({ city, date, interests, freeText });
      setPlan(result);
    } catch {
      setError("Something went wrong. Please check that the backend is running and try again.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="app">
      <header className="app-header">
        <h1 className="app-title">unbored.ai</h1>
        <p className="app-subtitle">Turn your interests into a perfect day plan</p>
      </header>

      <main className="app-main">
        <section className="form-section">
          <form onSubmit={handleSubmit} className="plan-form">
            <LocationInput
              city={city}
              date={date}
              onCityChange={setCity}
              onDateChange={setDate}
            />
            <InterestSelector
              selected={interests}
              freeText={freeText}
              onToggle={toggleInterest}
              onFreeTextChange={setFreeText}
            />
            {error && <p className="error-message">{error}</p>}
            <button type="submit" className="submit-btn" disabled={loading}>
              {loading ? "Creating your plan…" : "Generate Day Plan ✨"}
            </button>
          </form>
        </section>

        {loading && (
          <section className="loading-section">
            <div className="spinner" />
            <p>Generating your day plan…</p>
          </section>
        )}

        {plan && (
          <section className="results-section">
            <div className="results-header">
              <h2 className="results-title">Your day in {city}</h2>
              <WeatherBadge weather={plan.weather} />
            </div>
            <div className="results-body">
              <div className="timeline-panel">
                <DayPlanTimeline
                  activities={plan.activities}
                  activeIndex={activeIndex}
                  onActivityClick={setActiveIndex}
                />
              </div>
              <div className="map-panel">
                <MapView activities={plan.activities} apiKey={GOOGLE_MAPS_API_KEY} />
              </div>
            </div>
          </section>
        )}
      </main>
    </div>
  );
}
