import { CHECKPOINTS } from "../../data/shield";

/* Personaje pixel que avanza por la pista */
function Sprite() {
  const px = [
    [2, 0, 4, 1, "#ff4f64"], [1, 1, 6, 1, "#ff4f64"],
    [2, 2, 4, 2, "#ffd9a8"], [3, 2, 1, 1, "#0c0a1a"], [5, 2, 1, 1, "#0c0a1a"],
    [1, 4, 6, 2, "#6a55ff"], [0, 4, 1, 1, "#ffd9a8"], [7, 4, 1, 1, "#ffd9a8"],
    [2, 6, 1, 2, "#3b2a9e"], [5, 6, 1, 2, "#3b2a9e"]
  ];
  return (
    <svg viewBox="0 0 8 8" shapeRendering="crispEdges" aria-hidden="true">
      {px.map(([x, y, w, h, f], i) => <rect key={i} x={x} y={y} width={w} height={h} fill={f} />)}
    </svg>
  );
}

/** Pista de progreso: un input range accesible con una capa visual de "nivel" encima */
export default function ProgressTrack({ value, onChange, labelledBy }) {
  const max = CHECKPOINTS.length - 1;
  const pct = (value / max) * 100;

  return (
    <div className="track-wrap">
      <div className="track" style={{ "--pct": `${pct}%` }}>
        <div className="track__line" />
        {CHECKPOINTS.map((cp, i) => (
          <span key={cp} className={`track__flag ${i <= value ? "is-done" : ""}`} style={{ left: `${(i / max) * 100}%` }} />
        ))}
        <span className="track__sprite"><Sprite /></span>
        <input
          type="range"
          min="0"
          max={max}
          step="1"
          value={value}
          onChange={(e) => onChange(Number(e.target.value))}
          aria-labelledby={labelledBy}
          aria-valuetext={CHECKPOINTS[value]}
        />
      </div>
      <div className="track__labels">
        {CHECKPOINTS.map((cp, i) => (
          <button
            key={cp}
            type="button"
            tabIndex={-1}
            className={i === value ? "is-current" : ""}
            onClick={() => onChange(i)}
          >
            {cp}
          </button>
        ))}
      </div>
    </div>
  );
}
