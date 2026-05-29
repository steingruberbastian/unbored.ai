import type { Activity } from "../types";
import { TYPE_COLORS } from "../types";
import "./DayPlanTimeline.css";

interface Props {
  activities: Activity[];
  activeIndex: number | null;
  onActivityClick: (index: number) => void;
}

export function DayPlanTimeline({ activities, activeIndex, onActivityClick }: Props) {
  return (
    <div className="timeline">
      {activities.map((activity, index) => (
        <div
          key={index}
          className={`timeline-item ${activeIndex === index ? "active" : ""}`}
          onClick={() => onActivityClick(index)}
        >
          <div
            className="timeline-dot"
            style={{ backgroundColor: TYPE_COLORS[activity.type] ?? "#888" }}
          />
          <div className="timeline-connector" />
          <div className="timeline-content">
            <div className="timeline-time">{activity.time}</div>
            <div className="timeline-title">{activity.title}</div>
            <div className="timeline-meta">
              <span
                className="type-badge"
                style={{ backgroundColor: TYPE_COLORS[activity.type] ?? "#888" }}
              >
                {activity.type}
              </span>
              <span className="timeline-duration">{activity.durationMinutes} min</span>
            </div>
            <div className="timeline-description">{activity.description}</div>
            <div className="timeline-location">📍 {activity.locationName}</div>
          </div>
        </div>
      ))}
    </div>
  );
}
