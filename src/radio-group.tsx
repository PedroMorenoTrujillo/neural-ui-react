'use client';
import { useId } from 'react';
import { Radio } from './radio.js';
import { useValue } from './use-value.js';
import { type State } from './shared.js';
export function RadioGroup({
  label,
  name,
  required,
  options,
  ...state
}: State<string> & {
  label: string;
  name?: string;
  required?: boolean;
  options: readonly { value: string; label: string; disabled?: boolean }[];
}) {
  const id = useId(),
    [value, set] = useValue(state, '');
  return (
    <div
      className="neu-radio-group"
      role="radiogroup"
      aria-required={required}
      aria-invalid={required ? !value : undefined}
      aria-label={label}
    >
      {options.map((o) => (
        <Radio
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
