'use client';
import { useId } from 'react';
import { Radio } from './radio.js';
import { useValue } from './use-value.js';
import { type State } from './shared.js';
export function RadioGroup({
  label,
  readOnly,
  invalid,
  direction,
  name,
  required,
  options,
  ...state
}: State<string> & {
  label: string;
  readOnly?: boolean;
  invalid?: boolean;
  direction?: 'row' | 'column';
  name?: string;
  required?: boolean;
  options: readonly {
    value: string;
    label: React.ReactNode;
    disabled?: boolean;
  }[];
}) {
  const id = useId(),
    [value, set] = useValue(state, '');
  return (
    <div
      className="neu-radio-group"
      style={
        direction
          ? {
              display: 'flex',
              flexDirection: direction,
              flexWrap: 'wrap',
              gap: 'var(--neu-space-3, 0.75rem)',
            }
          : undefined
      }
      aria-readonly={readOnly}
      role="radiogroup"
      aria-required={required}
      aria-invalid={invalid || (required ? !value : undefined)}
      aria-label={label}
    >
      {options.map((o) => (
        <Radio
          readOnly={readOnly}
          aria-invalid={invalid}
          key={o.value}
          {...o}
          name={name ?? id}
          required={required}
          checked={value === o.value}
          onChange={() => set(o.value)}
        />
      ))}
    </div>
  );
}
