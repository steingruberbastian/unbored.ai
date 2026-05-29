import { useEffect, useRef, useState } from "react";
import "./LocationInput.css";

interface PhotonFeature {
  properties: {
    name: string;
    country?: string;
    type?: string;
  };
}

interface Props {
  city: string;
  date: string;
  onCityChange: (value: string) => void;
  onDateChange: (value: string) => void;
}

export function LocationInput({ city, date, onCityChange, onDateChange }: Props) {
  const today = new Date().toISOString().split("T")[0];
  const [suggestions, setSuggestions] = useState<string[]>([]);
  const [showSuggestions, setShowSuggestions] = useState(false);
  const [activeIndex, setActiveIndex] = useState(-1);
  const debounceRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const wrapperRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    function handleClickOutside(e: MouseEvent) {
      if (wrapperRef.current && !wrapperRef.current.contains(e.target as Node)) {
        setShowSuggestions(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  function handleInput(value: string) {
    onCityChange(value);
    setActiveIndex(-1);

    if (debounceRef.current) clearTimeout(debounceRef.current);

    if (value.trim().length < 2) {
      setSuggestions([]);
      setShowSuggestions(false);
      return;
    }

    debounceRef.current = setTimeout(async () => {
      try {
        // city + town covers large & medium cities; lang=en for English names
        // Photon sorts by OSM importance → famous cities appear first
        const url =
          `https://photon.komoot.io/api/?q=${encodeURIComponent(value)}` +
          `&limit=8&lang=en&osm_tag=place:city&osm_tag=place:town`;
        const res = await fetch(url);
        const data = await res.json();

        const seen = new Set<string>();
        const cities: string[] = [];

        for (const feature of data.features as PhotonFeature[]) {
          const { name, country } = feature.properties;
          if (!name || !country) continue;
          const label = `${name}, ${country}`;
          if (!seen.has(label)) {
            seen.add(label);
            cities.push(label);
          }
        }

        setSuggestions(cities);
        setShowSuggestions(cities.length > 0);
      } catch {
        setSuggestions([]);
      }
    }, 280);
  }

  function handleSelect(label: string) {
    onCityChange(label);
    setSuggestions([]);
    setShowSuggestions(false);
    setActiveIndex(-1);
  }

  function handleKeyDown(e: React.KeyboardEvent) {
    if (!showSuggestions || suggestions.length === 0) return;
    if (e.key === "ArrowDown") {
      e.preventDefault();
      setActiveIndex((i) => Math.min(i + 1, suggestions.length - 1));
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      setActiveIndex((i) => Math.max(i - 1, -1));
    } else if (e.key === "Enter" && activeIndex >= 0) {
      e.preventDefault();
      handleSelect(suggestions[activeIndex]);
    } else if (e.key === "Escape") {
      setShowSuggestions(false);
    }
  }

  return (
    <div className="location-input">
      <div className="input-group">
        <label className="field-label" htmlFor="city">City</label>
        <div className="city-autocomplete" ref={wrapperRef}>
          <input
            id="city"
            type="text"
            className="text-input"
            placeholder="e.g. Zurich, Paris, Tokyo"
            value={city}
            onChange={(e) => handleInput(e.target.value)}
            onFocus={() => suggestions.length > 0 && setShowSuggestions(true)}
            onKeyDown={handleKeyDown}
            autoComplete="off"
          />
          {showSuggestions && (
            <ul className="suggestions-list" role="listbox">
              {suggestions.map((s, i) => (
                <li
                  key={s}
                  className={`suggestion-item ${i === activeIndex ? "active" : ""}`}
                  role="option"
                  aria-selected={i === activeIndex}
                  onMouseDown={() => handleSelect(s)}
                  onMouseEnter={() => setActiveIndex(i)}
                >
                  <span className="suggestion-icon">📍</span>
                  {s}
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>

      <div className="input-group">
        <label className="field-label" htmlFor="date">Date</label>
        <input
          id="date"
          type="date"
          className="text-input"
          value={date}
          min={today}
          onChange={(e) => onDateChange(e.target.value)}
        />
      </div>
    </div>
  );
}
