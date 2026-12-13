'use client';
import { useState } from 'react';
import { useValue } from './use-value.js';
import { type State } from './shared.js';
export function ToggleButtonGroup({
  label,
  items,
  disabledItems = [],
  ...state
}: State<string> & {
  items: readonly string[];
  disabledItems?: readonly string[];
  label: string;
}) {
  const enabled = items.filter((s) => !disabledItems.includes(s));
  const [v, set] = useValue(state, enabled[0] ?? '');
  const [roving, move] = useState<string>();
  const current = enabled.includes(roving ?? v) ? (roving ?? v) : enabled[0];
  return (
    <div
      role="group"
      aria-label={label}
      className="neu-toggle-group neu-toggle-group--md"
      onBlur={(e) => {
        if (!e.currentTarget.contains(e.relatedTarget)) move(undefined);
      }}
    >
      {items.map((s) => (
        <button
          type="button"
          className={
            'neu-toggle-group__btn' +
            (disabledItems.includes(s)
              ? ' neu-toggle-group__btn--disabled'
              : '') +
            (v === s ? ' neu-toggle-group__btn--active' : '')
          }
          key={s}
          disabled={disabledItems.includes(s)}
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
            const i = enabled.indexOf(s);
            const next =
              e.key === 'Home'
                ? 0
                : e.key === 'End'
                  ? enabled.length - 1
                  : (i +
                      enabled.length +
                      (e.key === 'ArrowDown' ||
                      e.key === (rtl ? 'ArrowLeft' : 'ArrowRight')
                        ? 1
                        : -1)) %
                    enabled.length;
            e.currentTarget.parentElement
              ?.querySelectorAll<HTMLButtonElement>('button:enabled')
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
