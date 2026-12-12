'use client';
import { useValue } from './use-value.js';
import { type State } from './shared.js';
export type DateRange = readonly [string, string];
export function DateTimeRangeInput({
  label,
  startLabel,
  endLabel,
  min,
  max,
  ...state
}: State<DateRange> & {
  label: string;
  startLabel: string;
  endLabel: string;
  min?: string;
  max?: string;
}) {
  const [[start, end], set] = useValue<DateRange>(state, ['', '']);
  return (
    <fieldset className="neu-row neu-surface">
      <legend>{label}</legend>
      <label className="neu-stack">
        {startLabel}
        <input
          type="datetime-local"
          className="neu-date-input__trigger"
          value={start}
          min={min}
          max={end || max}
          onChange={(e) => set([e.target.value, end])}
        />
      </label>
      <label className="neu-stack">
        {endLabel}
        <input
          type="datetime-local"
          className="neu-date-input__trigger"
          value={end}
          min={start || min}
          max={max}
          onChange={(e) => set([start, e.target.value])}
        />
      </label>
    </fieldset>
  );
}
