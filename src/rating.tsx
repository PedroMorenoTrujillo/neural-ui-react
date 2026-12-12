'use client';
import { useState } from 'react';
import { useValue } from './use-value.js';
import type { State } from './shared.js';
export function Rating({
  label,
  max = 5,
  disabled,
  ...state
}: State<number> & { label: string; max?: number; disabled?: boolean }) {
  const [v, set] = useValue(state, 0),
    [hover, preview] = useState<number>();
  return (
    <div
      role="radiogroup"
      aria-label={label}
      className={'neu-rating' + (disabled ? ' neu-rating--disabled' : '')}
      onMouseLeave={() => preview(undefined)}
    >
      {Array.from({ length: max }, (_, i) => {
        const filled = (hover ?? v) > i;
        return (
          <span key={i} className="neu-rating__item">
            <button
              type="button"
              className={
                'neu-rating__star' + (filled ? ' neu-rating__star--filled' : '')
              }
              role="radio"
              aria-label={String(i + 1)}
              aria-checked={v === i + 1}
              disabled={disabled}
              onMouseEnter={() => !disabled && preview(i + 1)}
              tabIndex={i === Math.max(0, v - 1) ? 0 : -1}
              onClick={() => {
                preview(undefined);
                set(v === i + 1 ? 0 : i + 1);
              }}
              onKeyDown={(e) => {
                if (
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
                const step =
                  e.key === 'ArrowDown' ||
                  e.key === (rtl ? 'ArrowLeft' : 'ArrowRight')
                    ? 1
                    : -1;
                const next =
                  e.key === 'Home'
                    ? 0
                    : e.key === 'End'
                      ? max - 1
                      : (i + step + max) % max;
                preview(undefined);
                set(next + 1);
                e.currentTarget
                  .closest('[role=radiogroup]')
                  ?.querySelectorAll('button')
                  [next]?.focus();
              }}
            >
              <svg
                aria-hidden="true"
                className="neu-rating__icon"
                width="24"
                height="24"
                viewBox="0 0 24 24"
                fill={filled ? 'currentColor' : 'none'}
                stroke="currentColor"
                strokeLinejoin="round"
                strokeWidth="1.8"
              >
                <path d="M12 2l3 6.5 7 .9-5.1 5 1.2 7-6.1-3.3-6.1 3.3 1.2-7-5.1-5 7-.9Z" />
              </svg>
            </button>
          </span>
        );
      })}
    </div>
  );
}
