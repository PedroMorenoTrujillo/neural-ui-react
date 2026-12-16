'use client';
import { useValue } from './use-value.js';
import { clamp, type State } from './shared.js';
import { useRef, type PointerEvent } from 'react';
export function Knob({
  label,
  readOnly,
  invalid,
  id,
  name,
  ariaLabel,
  describedBy,
  required,
  size = 96,
  showValue = true,
  min = 0,
  max = 100,
  step = 1,
  disabled,
  ...state
}: State<number> & {
  label: string;
  readOnly?: boolean;
  invalid?: boolean;
  id?: string;
  name?: string;
  ariaLabel?: string;
  describedBy?: string;
  required?: boolean;
  size?: number;
  showValue?: boolean;
  min?: number;
  max?: number;
  step?: number;
  disabled?: boolean;
}) {
  const [value, set] = useValue(state, min),
    v = Math.min(max, Math.max(min, value)),
    pct = max > min ? clamp(((v - min) * 100) / (max - min)) : 0;
  const drag = useRef<{
    id: number;
    cx: number;
    cy: number;
    radius: number;
    angle: number | null;
    y: number;
    value: number;
    vertical: boolean;
  } | null>(null);
  function adjust(e: PointerEvent<HTMLInputElement>) {
    const origin = drag.current;
    if (
      !origin ||
      origin.id !== e.pointerId ||
      disabled ||
      readOnly ||
      max <= min ||
      step <= 0
    )
      return;
    const x = e.clientX - origin.cx;
    const y = e.clientY - origin.cy;
    const range = max - min;
    let delta: number;
    if (origin.vertical) {
      // A drag starting on the value has no reliable initial angle.
      delta = ((origin.y - e.clientY) * range) / 150;
      origin.y = e.clientY;
    } else {
      if (Math.hypot(x, y) < origin.radius * 0.15) {
        origin.angle = null;
        return;
      }
      const angle = Math.atan2(y, x);
      const turn = angle - (origin.angle ?? angle);
      origin.angle = angle;
      // Use the short arc across the -π/π boundary, even during a full sweep.
      const radians = Math.atan2(Math.sin(turn), Math.cos(turn));
      delta = (radians * 180 * range) / (Math.PI * 260);
    }
    origin.value = Math.min(max, Math.max(min, origin.value + delta));
    const steps = Math.min(
      Math.round((origin.value - min) / step),
      Math.floor(range / step + 1e-10),
    );
    const next = Number((min + steps * step).toPrecision(12));
    if (next !== v) set(next);
  }
  return (
    <label className={'neu-knob' + (disabled ? ' neu-knob--disabled' : '')}>
      <span className="neu-knob__dial">
        <svg
          className="neu-knob__svg"
          width={size}
          height={size}
          viewBox="0 0 100 100"
          aria-hidden="true"
        >
          <g
            transform="rotate(140 50 50)"
            strokeWidth="10"
            strokeLinecap="round"
            fill="none"
          >
            <circle
              className="neu-knob__track"
              cx={50}
              cy={50}
              r={43}
              pathLength={360}
              strokeDasharray="260 360"
            />
            {pct > 0 && (
              <circle
                className="neu-knob__value-arc"
                cx={50}
                cy={50}
                r={43}
                pathLength={360}
                strokeDasharray={pct * 2.6 + ' 360'}
              />
            )}
            <circle
              className="neu-knob__indicator"
              cx={93}
              cy={50}
              r={6}
              transform={'rotate(' + pct * 2.6 + ' 50 50)'}
            />
          </g>
        </svg>
        {showValue && (
          <span className="neu-knob__display" aria-hidden="true">
            {v}
          </span>
        )}
        <input
          type="range"
          id={id}
          name={name}
          required={required}
          aria-invalid={invalid}
          aria-readonly={readOnly}
          aria-label={ariaLabel || undefined}
          aria-describedby={describedBy}
          onKeyDown={(e) => {
            if (readOnly && /^(Arrow|Home|End|Page)/.test(e.key))
              e.preventDefault();
          }}
          min={min}
          max={max}
          step={step}
          disabled={disabled}
          value={v}
          onChange={(e) => {
            if (!readOnly) set(e.target.valueAsNumber);
          }}
          onPointerDown={(e) => {
            if (e.button !== 0 || !e.isPrimary) return;
            e.preventDefault();
            e.currentTarget.focus();
            if (readOnly) return;
            e.currentTarget.setPointerCapture(e.pointerId);
            const rect = e.currentTarget.getBoundingClientRect();
            const cx = rect.left + rect.width / 2;
            const cy = rect.top + rect.height / 2;
            const radius = Math.min(rect.width, rect.height) / 2;
            const x = e.clientX - cx;
            const y = e.clientY - cy;
            drag.current = {
              id: e.pointerId,
              cx,
              cy,
              radius,
              angle: Math.atan2(y, x),
              y: e.clientY,
              value: v,
              vertical: Math.hypot(x, y) < radius * 0.15,
            };
          }}
          onPointerMove={adjust}
          onLostPointerCapture={() => (drag.current = null)}
        />
      </span>
      <span className="neu-knob__label">{label}</span>
    </label>
  );
}
