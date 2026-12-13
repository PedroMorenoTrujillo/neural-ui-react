'use client';
import { DateInput } from './date-input.js';
import { useValue } from './use-value.js';
import type { State } from './shared.js';
export type DateRange = readonly [string, string];
export function DateTimeRangeInput({
  label,
  startLabel,
  endLabel,
  min,
  max,
  locale = 'en',
  ...state
}: State<DateRange> & {
  label: string;
  startLabel: string;
  endLabel: string;
  locale?: 'es' | 'en';
  min?: string;
  max?: string;
}) {
  const [range, set] = useValue<DateRange>(state, ['', '']);
  return (
    <fieldset className="neu-row neu-surface">
      <legend>{label}</legend>
      {([0, 1] as const).map((i) => {
        const date = range[i].slice(0, 10),
          time = range[i].slice(11),
          low = i === 1 && range[0] ? range[0] : min,
          high = i === 0 && range[1] ? range[1] : max;
        const title = i === 0 ? startLabel : endLabel;
        function update(day: string, hour: string) {
          let value = day ? day + 'T' + (hour || '00:00') : '';
          if (value && low && value < low) value = low;
          if (high && value > high) value = high;
          set(i === 0 ? [value, range[1]] : [range[0], value]);
        }
        return (
          <div className="neu-stack" key={i}>
            <DateInput
              locale={locale}
              label={title}
              value={date}
              min={low?.slice(0, 10)}
              max={high?.slice(0, 10)}
              onValueChange={(d) => update(d, time)}
            />
            <label>
              {title} · {locale === 'es' ? 'Hora' : 'Time'}{' '}
              <input
                type="time"
                className="neu-control"
                value={time}
                disabled={!date}
                min={low?.startsWith(date) ? low.slice(11) : undefined}
                max={high?.startsWith(date) ? high.slice(11) : undefined}
                onChange={(e) => update(date, e.target.value)}
              />
            </label>
          </div>
        );
      })}
    </fieldset>
  );
}
