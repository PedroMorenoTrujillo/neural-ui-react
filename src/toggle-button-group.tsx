'use client';
import { useState } from 'react';
import { useValue } from './use-value.js';
import { type State } from './shared.js';
export function ToggleButtonGroup({
  renderItem,
  label,
  mode = 'single',
  selectedValues,
  defaultSelectedValues,
  onSelectedValuesChange,
  size = 'md',
  readOnly,
  disabled,
  required,
  deselectable = false,
  invalid,
  items,
  disabledItems = [],
  ...state
}: State<string> & {
  items: readonly string[];
  disabledItems?: readonly string[];
  renderItem?: (item: string) => React.ReactNode;
  label: string;
  mode?: 'single' | 'multiple';
  selectedValues?: readonly string[];
  defaultSelectedValues?: readonly string[];
  onSelectedValuesChange?: (values: readonly string[]) => void;
  size?: 'sm' | 'md' | 'lg';
  readOnly?: boolean;
  disabled?: boolean;
  required?: boolean;
  deselectable?: boolean;
  invalid?: boolean;
}) {
  const enabled = items.filter((s) => !disabledItems.includes(s));
  const [v, set] = useValue(state, enabled[0] ?? '');
  const [many, update] = useValue<readonly string[]>(
    {
      value: selectedValues,
      defaultValue: defaultSelectedValues,
      onValueChange: onSelectedValuesChange,
    },
    [],
  );
  const multiple = mode === 'multiple';
  const pressed = (s: string) => (multiple ? many.includes(s) : v === s);
  function choose(s: string) {
    if (readOnly || disabled) return;
    if (
      pressed(s) &&
      (!deselectable || (required && (!multiple || many.length === 1)))
    )
      return;
    if (multiple)
      update(pressed(s) ? many.filter((item) => item !== s) : [...many, s]);
    else set(v === s ? '' : s);
  }
  const [roving, move] = useState<string>();
  const current = enabled.includes(roving ?? v) ? (roving ?? v) : enabled[0];
  return (
    <div
      role="group"
      aria-label={label}
      aria-invalid={invalid}
      aria-disabled={disabled || readOnly}
      className={'neu-toggle-group neu-toggle-group--' + size}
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
            (pressed(s) ? ' neu-toggle-group__btn--active' : '')
          }
          key={s}
          disabled={disabled || disabledItems.includes(s)}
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
          onClick={() => choose(s)}
          aria-pressed={pressed(s)}
        >
          {renderItem?.(s) ?? s}
        </button>
      ))}
    </div>
  );
}
