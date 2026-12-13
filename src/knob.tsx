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
  const drag = useRef<{ y: number; start: number; id: number } | null>(null);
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
    const delta = ((origin.y - e.clientY) * (max - min)) / 150;
    const next = min + Math.round((origin.start + delta - min) / step) * step;
    set(Math.min(max, Math.max(min, Number(next.toPrecision(12)))));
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
            drag.current = { start: v, y: e.clientY, id: e.pointerId };
          }}
          onPointerMove={adjust}
          onLostPointerCapture={() => (drag.current = null)}
        />
      </span>
      <span className="neu-knob__label">{label}</span>
    </label>
  );
}
