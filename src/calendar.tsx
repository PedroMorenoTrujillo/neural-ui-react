'use client';
import { useState } from 'react';
import { useValue } from './use-value.js';
import { type State } from './shared.js';
export function Calendar({
  month,
  locale = 'en',
  previous = 'Previous',
  next = 'Next',
  ...state
}: State<string> & {
  month: string;
  locale?: string;
  previous?: string;
  next?: string;
}) {
  const [selected, set] = useValue(state, ''),
    [offset, move] = useState(0);
  const first = new Date(month + '-01T00:00:00Z');
  first.setUTCMonth(first.getUTCMonth() + offset);
  const count = new Date(
      Date.UTC(first.getUTCFullYear(), first.getUTCMonth() + 1, 0),
    ).getUTCDate(),
    skip = (first.getUTCDay() + 6) % 7,
    prefix = first.toISOString().slice(0, 8),
    format = (d: Date, options: Intl.DateTimeFormatOptions) =>
      new Intl.DateTimeFormat(locale, { ...options, timeZone: 'UTC' }).format(
        d,
      );
  return (
    <div className="neu-calendar neu-calendar--month" style={{ width: '100%' }}>
      <div className="neu-calendar__nav">
        <button
          type="button"
          className="neu-calendar__nav-btn"
          aria-label={previous}
          onClick={() => move(offset - 1)}
        >
          −
        </button>
        <output className="neu-calendar__title">
          {format(first, { month: 'long', year: 'numeric' })}
        </output>
        <button
          type="button"
          className="neu-calendar__nav-btn"
          aria-label={next}
          onClick={() => move(offset + 1)}
        >
          +
        </button>
      </div>
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(7,minmax(0,1fr))',
          textAlign: 'center',
        }}
      >
        {Array.from({ length: 7 }, (_, i) => (
          <span className="neu-calendar__weekday" key={i}>
            {format(new Date(Date.UTC(2024, 0, i + 1)), { weekday: 'narrow' })}
          </span>
        ))}
        {Array.from({ length: count }, (_, i) => {
          const key = prefix + String(i + 1).padStart(2, '0');
          return (
            <button
              type="button"
              className={
                'neu-calendar__day neu-calendar__day-select' +
                (key === selected ? ' neu-calendar__day--selected' : '')
              }
              style={{
                gridColumnStart: i === 0 ? skip + 1 : undefined,
                padding: 4,
              }}
              aria-label={
                i + 1 + ' ' + format(first, { month: 'long', year: 'numeric' })
              }
              aria-pressed={key === selected}
              key={key}
              onClick={() => set(key)}
            >
              <span className="neu-calendar__day-number">{i + 1}</span>
            </button>
          );
        })}
      </div>
    </div>
  );
}
