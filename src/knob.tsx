'use client';
import { useValue } from './use-value.js';
import { clamp, type State } from './shared.js';
export function Knob({
  label,
  min = 0,
  max = 100,
  step = 1,
  ...state
}: State<number> & {
  label: string;
  min?: number;
  max?: number;
  step?: number;
}) {
  const [v, set] = useValue(state, min),
    pct = clamp((100 * (v - min)) / (max - min));
  return (
    <label className="neu-knob">
      {label}
      <svg
        className="neu-knob__dial"
        width="100"
        height="100"
        viewBox="0 0 100 100"
        aria-hidden="true"
      >
        <circle
          className="neu-knob__track"
          cx="50"
          cy="50"
          r="42"
          stroke="var(--neu-surface-3)"
          fill="none"
          strokeWidth="8"
        />
        <circle
          cx="50"
          cy="50"
          r="42"
          stroke="var(--neu-primary)"
          strokeWidth="8"
          fill="none"
          pathLength="100"
          strokeDasharray={pct + ' 100'}
          transform="rotate(-90 50 50)"
        />
        <text x="50" y="55" textAnchor="middle" fill="currentColor">
          {v}
        </text>
      </svg>
      <input
        type="range"
        min={min}
        max={max}
        step={step}
        value={v}
        onChange={(e) => set(e.target.valueAsNumber)}
      />
    </label>
  );
}
