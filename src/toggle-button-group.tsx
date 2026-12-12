'use client';
import { useState } from 'react';
import { useValue } from './use-value.js';
import { type State } from './shared.js';
export function ToggleButtonGroup({
  label,
  items,
  ...state
}: State<string> & { items: readonly string[]; label: string }) {
  const [v, set] = useValue(state, items[0] ?? '');
  const [roving, move] = useState<string>();
  const current = items.includes(roving ?? v) ? (roving ?? v) : items[0];
  return (
    <div
      role="group"
      aria-label={label}
      className="neu-toggle-group"
      onBlur={(e) => {
        if (!e.currentTarget.contains(e.relatedTarget)) move(undefined);
      }}
    >
      {items.map((s, i) => (
        <button
          type="button"
          className={
            'neu-toggle-group__btn' +
            (v === s ? ' neu-toggle-group__btn--active' : '')
          }
          key={s}
          tabIndex={current === s ? 0 : -1}
          onFocus={() => move(s)}
          onKeyDown={(e) => {
            if (
              ![
                'Home',
                'End',
                'ArrowLeft',
                'ArrowUp',
                'ArrowDown',
                'ArrowRight',
              ].includes(e.key)
            )
              return;
            e.preventDefault();
            const rtl = getComputedStyle(e.currentTarget).direction === 'rtl';
            const next =
              e.key === 'Home'
                ? 0
                : e.key === 'End'
                  ? items.length - 1
                  : (i +
                      items.length +
                      (e.key === 'ArrowDown' ||
                      e.key === (rtl ? 'ArrowLeft' : 'ArrowRight')
                        ? 1
                        : -1)) %
                    items.length;
            e.currentTarget.parentElement
              ?.querySelectorAll('button')
              [next]?.focus();
          }}
          onClick={() => set(s)}
          aria-pressed={s === v}
        >
          {s}
        </button>
      ))}
    </div>
  );
}
