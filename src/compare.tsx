'use client';
import type { CSSProperties, ReactNode } from 'react';
import { useValue } from './use-value.js';
import { clamp, type State } from './shared.js';
export function Compare({
  before,
  after,
  label,
  height = 220,
  ...state
}: State<number> & {
  before: ReactNode;
  after: ReactNode;
  label: string;
  height?: number;
}) {
  const [value, set] = useValue(state, 50),
    pct = clamp(value);
  return (
    <div
      className="neu-compare"
      style={
        {
          width: '100%',
          height,
          '--neu-compare-percent': pct + '%',
        } as CSSProperties
      }
      onPointerDown={(e) => {
        e.currentTarget.setPointerCapture(e.pointerId);
        e.currentTarget.querySelector('input')?.focus();
      }}
      onPointerMove={(e) => {
        if (!e.currentTarget.hasPointerCapture(e.pointerId)) return;
        const rect = e.currentTarget.getBoundingClientRect(),
          x =
            getComputedStyle(e.currentTarget).direction === 'rtl'
              ? rect.right - e.clientX
              : e.clientX - rect.left;
        set(clamp(Math.round((100 * x) / rect.width)));
      }}
    >
      <div className="neu-compare__item" data-position="before">
        {before}
      </div>
      <div className="neu-compare__item" data-position="after">
        {after}
      </div>
      <span className="neu-compare__indicator" />
      <span className="neu-compare__handle">
        <input
          type="range"
          min={0}
          max={100}
          value={pct}
          aria-label={label}
          className="neu-compare__input"
          onChange={(e) => set(e.target.valueAsNumber)}
        />
      </span>
    </div>
  );
}
