'use client';
import { useState, useRef } from 'react';
import { useValue } from './use-value.js';
import type { State } from './shared.js';
export type RatingProps = State<number> & {
  label: string;
  id?: string;
  invalid?: boolean;
  describedBy?: string;
  max?: number;
  disabled?: boolean;
  readOnly?: boolean;
  step?: 1 | 0.5;
  required?: boolean;
  name?: string;
  formatValue?: (value: number) => string;
};
function Star({ filled }: { filled: boolean }) {
  return (
    <svg
      aria-hidden="true"
      className="neu-rating__icon"
      width="24"
      height="24"
      viewBox="0 0 24 24"
      fill={filled ? 'currentColor' : 'none'}
      stroke="currentColor"
      strokeLinejoin="round"
      strokeWidth="1.5"
    >
      <polygon points="12,2 15.09,8.26 22,9.27 17,14.14 18.18,21.02 12,17.77 5.82,21.02 7,14.14 2,9.27 8.91,8.26" />
    </svg>
  );
}
export function Rating({
  label,
  id,
  invalid,
  describedBy,
  max = 5,
  disabled,
  readOnly,
  step = 1,
  required,
  name,
  formatValue = String,
  ...state
}: RatingProps) {
  const [value, set] = useValue(state, 0),
    [hover, preview] = useState<number>(),
    last = useRef(0);
  const count = Number.isFinite(max) ? Math.max(1, Math.floor(max)) : 5;
  const v = Math.min(count, Math.max(0, Math.round(value / step) * step || 0));
  const fixed = readOnly || disabled;
  const cls =
    'neu-rating' +
    (disabled ? ' neu-rating--disabled' : '') +
    (readOnly ? ' neu-rating--readonly' : '');
  function update(n: number) {
    if (fixed) return;
    preview(undefined);
    if (n) last.current = n;
    set(n);
  }
  if (step === 0.5)
    return (
      <div className={cls + ' neu-rating--range'}>
        {Array.from({ length: count }, (_, i) => (
          <span className="neu-rating__item" key={i} aria-hidden="true">
            {[0.5, 1].map((half) => {
              const filled = v >= i + half;
              return (
                <span
                  key={half}
                  className={
                    'neu-rating__star neu-rating__star--half neu-rating__star--' +
                    (half === 1 ? 'second' : 'first') +
                    '-half' +
                    (filled ? ' neu-rating__star--filled' : '')
                  }
                >
                  <Star filled={filled} />
                </span>
              );
            })}
          </span>
        ))}
        <input
          type="range"
          min={0}
          max={count}
          step={step}
          disabled={disabled}
          aria-label={label}
          id={id}
          aria-invalid={invalid}
          aria-describedby={describedBy}
          aria-valuetext={formatValue(v)}
          aria-readonly={readOnly}
          value={v}
          onPointerDown={(e) => {
            if (readOnly) {
              e.preventDefault();
              e.currentTarget.focus();
            }
          }}
          onChange={(e) => {
            const next = e.target.valueAsNumber;
            if (next || !required) update(next);
          }}
          onKeyDown={(e) => {
            if (readOnly && e.key !== 'Tab') {
              if (
                e.key.startsWith('Arrow') ||
                ['Home', 'End', 'PageUp', 'PageDown'].includes(e.key)
              )
                e.preventDefault();
              return;
            }
            if (e.key === ' ' || e.key === 'Enter') {
              e.preventDefault();
              if (v) last.current = v;
              update(
                v && !required ? 0 : Math.min(count, last.current || step),
              );
            }
            if (e.key === 'Home' && required) {
              e.preventDefault();
              update(step);
            }
          }}
        />
        {name && (
          <input
            type="hidden"
            name={name}
            disabled={disabled}
            value={v || ''}
          />
        )}
      </div>
    );
  return (
    <div
      aria-label={label}
      id={id}
      aria-invalid={invalid}
      aria-describedby={describedBy}
      role="radiogroup"
      aria-required={required}
      aria-readonly={readOnly}
      className={cls}
      onMouseLeave={() => preview(undefined)}
    >
      {Array.from({ length: count }, (_, i) => {
        const filled = (hover ?? v) > i;
        return (
          <span key={i} className="neu-rating__item">
            <button
              type="button"
              role="radio"
              aria-label={formatValue(i + 1)}
              aria-checked={v === i + 1}
              aria-disabled={fixed}
              disabled={disabled}
              className={
                'neu-rating__star' + (filled ? ' neu-rating__star--filled' : '')
              }
              tabIndex={i === Math.max(0, v - 1) ? 0 : -1}
              onMouseEnter={() => !fixed && preview(i + 1)}
              onClick={() => update(v === i + 1 && !required ? 0 : i + 1)}
              onKeyDown={(e) => {
                if (
                  fixed ||
                  ![
                    'ArrowDown',
                    'ArrowUp',
                    'ArrowLeft',
                    'ArrowRight',
                    'Home',
                    'End',
                  ].includes(e.key)
                )
                  return;
                e.preventDefault();
                const rtl =
                  getComputedStyle(e.currentTarget).direction === 'rtl';
                const delta =
                  e.key === 'ArrowDown' ||
                  e.key === (rtl ? 'ArrowLeft' : 'ArrowRight')
                    ? 1
                    : -1;
                const next =
                  e.key === 'Home'
                    ? 0
                    : e.key === 'End'
                      ? count - 1
                      : (i + delta + count) % count;
                update(next + 1);
                e.currentTarget
                  .closest('[role=radiogroup]')
                  ?.querySelectorAll('button')
                  [next]?.focus();
              }}
            >
              <Star filled={filled} />
            </button>
          </span>
        );
      })}
      {name && (
        <input type="hidden" name={name} disabled={disabled} value={v || ''} />
      )}
    </div>
  );
}
