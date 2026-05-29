import { GoogleMap, InfoWindow, Marker, useJsApiLoader } from "@react-google-maps/api";
import { useState } from "react";
import type { Activity } from "../types";
import { TYPE_COLORS } from "../types";
import "./MapView.css";

interface Props {
  activities: Activity[];
  apiKey: string;
}

const MAP_CONTAINER_STYLE = { width: "100%", height: "100%" };

export function MapView({ activities, apiKey }: Props) {
  const { isLoaded } = useJsApiLoader({ googleMapsApiKey: apiKey });
  const [selectedIndex, setSelectedIndex] = useState<number | null>(null);

  if (!isLoaded) {
    return <div className="map-placeholder">Loading map…</div>;
  }

  const validActivities = activities.filter((a) => a.lat !== 0 || a.lng !== 0);
  if (validActivities.length === 0) {
    return <div className="map-placeholder">No location data available</div>;
  }

  const center = {
    lat: validActivities.reduce((s, a) => s + a.lat, 0) / validActivities.length,
    lng: validActivities.reduce((s, a) => s + a.lng, 0) / validActivities.length,
  };

  return (
    <GoogleMap mapContainerStyle={MAP_CONTAINER_STYLE} center={center} zoom={13}>
      {activities.map((activity, index) => {
        if (activity.lat === 0 && activity.lng === 0) return null;
        return (
          <Marker
            key={index}
            position={{ lat: activity.lat, lng: activity.lng }}
            label={{
              text: String(index + 1),
              color: "#fff",
              fontWeight: "bold",
            }}
            icon={{
              path: google.maps.SymbolPath.CIRCLE,
              scale: 14,
              fillColor: TYPE_COLORS[activity.type] ?? "#888",
              fillOpacity: 1,
              strokeColor: "#fff",
              strokeWeight: 2,
            }}
            onClick={() => setSelectedIndex(index)}
          />
        );
      })}

      {selectedIndex !== null && (
        <InfoWindow
          position={{ lat: activities[selectedIndex].lat, lng: activities[selectedIndex].lng }}
          onCloseClick={() => setSelectedIndex(null)}
        >
          <div className="info-window">
            <strong>{activities[selectedIndex].time} – {activities[selectedIndex].title}</strong>
            <p>{activities[selectedIndex].description}</p>
          </div>
        </InfoWindow>
      )}
    </GoogleMap>
  );
}
