import { INTEREST_TAGS } from "../types";
import "./InterestSelector.css";

interface Props {
  selected: string[];
  freeText: string;
  onToggle: (id: string) => void;
  onFreeTextChange: (value: string) => void;
}

export function InterestSelector({ selected, freeText, onToggle, onFreeTextChange }: Props) {
  return (
    <div className="interest-selector">
      <label className="field-label">Interests</label>
      <div className="tag-grid">
        {INTEREST_TAGS.map((tag) => (
          <button
            key={tag.id}
            type="button"
            className={`tag-chip ${selected.includes(tag.id) ? "selected" : ""}`}
            onClick={() => onToggle(tag.id)}
          >
            {tag.label}
          </button>
        ))}
      </div>
      <textarea
        className="free-text"
        placeholder="Any additional preferences? (e.g. I prefer quiet places, no crowded areas)"
        value={freeText}
        onChange={(e) => onFreeTextChange(e.target.value)}
        rows={2}
      />
    </div>
  );
}
