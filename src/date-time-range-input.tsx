'use client';
import { useNeuralConfig } from './config.js';

import { DateInput } from './date-input.js';
import { useValue } from './use-value.js';
import type { State } from './shared.js';
export type DateRange = readonly [string, string];
export type DateTimeRangeInputProps = State<DateRange> & {
  label: string;
  step?: number;
  invalid?: boolean;
  floatingLabel?: boolean;
  startLabel: string;
  endLabel: string;
  min?: string;
  max?: string;
  locale?: 'es' | 'en';
  required?: boolean;
  disabled?: boolean;
  readOnly?: boolean;
};
export function DateTimeRangeInput({
  label,
  step = 1,
  invalid,
  floatingLabel,
  startLabel,
  endLabel,
  min,
  max,
  locale: localeProp,
  required,
  disabled,
  readOnly,
  ...state
}: DateTimeRangeInputProps) {
  const config = useNeuralConfig();
  const locale =
    localeProp ?? (config.locale?.toLowerCase().startsWith('es') ? 'es' : 'en');

  const [range, set] = useValue<DateRange>(state, ['', '']);
  return (
    <fieldset className="neu-date-time-range-input" disabled={disabled}>
      <legend>{label}</legend>
      <div className="neu-date-time-range-input__controls">
        {([0, 1] as const).map((i) => {
          const low = i === 1 && range[0] ? range[0] : min,
            high = i === 0 && range[1] ? range[1] : max;
          return (
            <DateInput
              key={i}
              label={i === 0 ? startLabel : endLabel}
              locale={locale}
              required={required}
              disabled={disabled}
              readOnly={readOnly}
              invalid={invalid}
              staticLabel={!floatingLabel}
              includeTime
              step={step}
              value={range[i]}
              min={low?.slice(0, 10)}
              max={high?.slice(0, 10)}
              onValueChange={(next) => {
                const value =
                  next && low && next < low
                    ? low
                    : high && next > high
                      ? high
                      : next;
                set(i === 0 ? [value, range[1]] : [range[0], value]);
              }}
            />
          );
        })}
      </div>
    </fieldset>
  );
}
