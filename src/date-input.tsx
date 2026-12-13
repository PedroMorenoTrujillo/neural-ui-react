'use client';
import { useId, type ComponentPropsWithRef } from 'react';
export type NativeDateInputProps = Omit<
  ComponentPropsWithRef<'input'>,
  'type' | 'children'
> & { label: string; hint?: string; error?: string };
export function NativeDateInput({
  label,
  hint,
  error,
  id,
  className,
  'aria-describedby': described,
  ...props
}: NativeDateInputProps) {
  const uid = useId(),
    field = id ?? uid;
  return (
    <div className="neu-date-input-host">
      <label
        htmlFor={field}
        className="neu-date-input neu-date-input--float neu-date-input--has-value"
      >
        <span className="neu-date-input__trigger">
          <span className="neu-date-input__float-label">{label}</span>
          <input
            type="date"
            {...props}
            id={field}
            className={['neu-date-input__field', className]
              .filter(Boolean)
              .join(' ')}
            aria-invalid={error ? true : props['aria-invalid']}
            aria-describedby={
              [described, (error || hint) && uid + '-help']
                .filter(Boolean)
                .join(' ') || undefined
            }
          />
        </span>
      </label>
      {(error || hint) && (
        <small
          className={error ? 'neu-date-input__error' : 'neu-date-input__hint'}
          id={uid + '-help'}
          role={error ? 'alert' : undefined}
        >
          {error || hint}
        </small>
      )}
    </div>
  );
}

import { useState, useRef, useEffect } from 'react';
import { useValue } from './use-value.js';
import { cx, type State } from './shared.js';

type DateLabels = {
  clear: string;
  open: string;
  previous: string;
  next: string;
  invalid: string;
};
export type DateInputProps = State<string> & {
  label: string;
  id?: string;
  name?: string;
  locale?: 'es' | 'en';
  labels?: Partial<DateLabels>;
  includeTime?: boolean;
  staticLabel?: boolean;
  hint?: string;
  error?: string;
  min?: string;
  max?: string;
  required?: boolean;
  disabled?: boolean;
  readOnly?: boolean;
};
const utc = (iso: string) => new Date(iso + 'T00:00:00Z');
const iso = (date: Date) => date.toISOString().slice(0, 10);
function valid(s: string) {
  return (
    /^\d{4}-\d{2}-\d{2}$/.test(s) &&
    Number.isFinite(utc(s).valueOf()) &&
    iso(utc(s)) === s
  );
}
function shift(day: string, steps: number) {
  const d = utc(day);
  d.setUTCDate(d.getUTCDate() + steps);
  return iso(d);
}
function month(day: string, steps: number) {
  const d = utc(day),
    n = d.getUTCDate();
  d.setUTCDate(1);
  d.setUTCMonth(d.getUTCMonth() + steps);
  const last = new Date(d);
  last.setUTCMonth(last.getUTCMonth() + 1, 0);
  d.setUTCDate(Math.min(n, last.getUTCDate()));
  return iso(d);
}
function display(day: string, eu: boolean) {
  if (!valid(day)) return '';
  const [year, m, d] = day.split('-');
  return (eu ? [d, m, year] : [m, d, year]).join('/');
}
export function DateInput({
  label,
  id,
  name,
  locale = 'en',
  labels,
  hint,
  error,
  min,
  max,
  required,
  disabled,
  readOnly,
  includeTime = false,
  staticLabel = false,
  ...state
}: DateInputProps) {
  const eu = locale === 'es';
  const words = {
    ...(eu
      ? {
          clear: 'Borrar fecha',
          open: 'Abrir calendario',
          previous: 'Mes anterior',
          next: 'Mes siguiente',
          invalid: 'Escribe una fecha válida en formato DD/MM/AAAA.',
        }
      : {
          clear: 'Clear date',
          open: 'Open calendar',
          previous: 'Previous month',
          next: 'Next month',
          invalid: 'Enter a valid date in MM/DD/YYYY format.',
        }),
    ...labels,
  };
  const uid = useId(),
    field = id ?? uid,
    panel = uid + '-calendar',
    input = useRef<HTMLInputElement>(null);
  const [raw, set] = useValue(state, ''),
    value = includeTime ? raw.slice(0, 10) : raw,
    time = includeTime ? raw.slice(11, 16) : '',
    [draft, edit] = useState<string>(),
    [invalid, flag] = useState(false),
    [cursor, move] = useState(''),
    [above, flip] = useState(false);
  const open = !!cursor && !disabled && !readOnly;
  const restrict = (s: string) =>
    min && s < min ? min : max && s > max ? max : s;
  const title = (s: string, o: Intl.DateTimeFormatOptions) =>
    utc(s).toLocaleDateString(eu ? 'es-ES' : 'en-US', {
      timeZone: 'UTC',
      ...o,
    });
  const start = open ? cursor.slice(0, 7) + '-01' : '';
  const offset = (day: string) => (utc(day).getUTCDay() + 6) % 7;
  const first = start ? shift(start, -offset(start)) : '';
  const message = error || (invalid ? words.invalid : undefined);
  function commit(s: string, hour = time) {
    if (s && (!valid(s) || s !== restrict(s))) {
      flag(true);
      return;
    }
    flag(false);
    edit(undefined);
    const next = s && includeTime ? s + 'T' + (hour || '00:00') : s;
    if (next !== raw) set(next);
  }
  function parse() {
    if (draft === undefined) return;
    const [day, hour, ...extra] = draft.trim().split(/,\s*|\s+/);
    const [a, b, y] = (day ?? '').split('/');
    if (!draft.trim()) return commit('');
    if (
      !a ||
      !b ||
      !y ||
      day?.split('/').length !== 3 ||
      extra.length ||
      (hour !== undefined &&
        (!includeTime || !/^([01]\d|2[0-3]):[0-5]\d$/.test(hour)))
    ) {
      flag(true);
      return;
    }
    commit(
      y +
        '-' +
        (eu ? b : a).padStart(2, '0') +
        '-' +
        (eu ? a : b).padStart(2, '0'),
      hour,
    );
  }
  function close() {
    move('');
    input.current?.focus();
  }
  function show() {
    if (readOnly || disabled) return;
    const rect = input.current?.getBoundingClientRect();
    flip(
      !!rect &&
        window.innerHeight - rect.bottom < 370 &&
        rect.top > window.innerHeight - rect.bottom,
    );
    const now = new Date();
    move(
      restrict(
        valid(value)
          ? value
          : iso(
              new Date(
                Date.UTC(now.getFullYear(), now.getMonth(), now.getDate()),
              ),
            ),
      ),
    );
  }
  useEffect(() => {
    if (open) document.getElementById(panel + cursor)?.focus();
  }, [cursor, open, panel]);
  useEffect(() => {
    if (disabled || readOnly) move('');
  }, [disabled, readOnly]);
  useEffect(() => {
    input.current?.setCustomValidity(message ?? '');
  }, [message]);
  function choose(s: string) {
    commit(s);
    close();
  }
  return (
    <div
      className="neu-date-input-host"
      style={{ position: 'relative' }}
      onBlur={(e) => {
        if (!e.currentTarget.contains(e.relatedTarget)) {
          move('');
          parse();
        }
      }}
      onKeyDown={(e) => {
        if (e.key === 'Escape' && open) {
          e.stopPropagation();
          e.preventDefault();
          close();
        }
      }}
    >
      <div
        className={cx(
          staticLabel
            ? 'neu-date-input'
            : 'neu-date-input neu-date-input--float',
          (!!value || draft !== undefined) && 'neu-date-input--has-value',
          open && 'neu-date-input--open',
          disabled && 'neu-date-input--disabled',
          readOnly && 'neu-date-input--readonly',
          !!message && 'neu-date-input--error',
        )}
      >
        {staticLabel && (
          <label className="neu-date-input__label" htmlFor={field}>
            {label}
          </label>
        )}
        <div className="neu-date-input__trigger">
          <svg
            className="neu-date-input__icon"
            aria-hidden="true"
            width="18"
            height="18"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
          >
            <rect x="3" y="5" width="18" height="16" rx="2" />
            <path d="M7 2v6m10-6v6M3 11h18" />
          </svg>
          <input
            className="neu-date-input__field"
            ref={input}
            type="text"
            role="combobox"
            aria-haspopup="dialog"
            aria-controls={open ? panel : undefined}
            aria-expanded={open}
            aria-invalid={!!message}
            aria-describedby={message || hint ? uid + 'help' : undefined}
            autoComplete="off"
            disabled={disabled}
            readOnly={readOnly}
            required={required}
            id={field}
            value={
              draft ??
              display(value, eu) +
                (includeTime && value ? ', ' + (time || '00:00') : '')
            }
            onChange={(e) => {
              edit(e.target.value);
              flag(false);
            }}
            onKeyDown={(e) => {
              if (e.key === 'ArrowDown' && !readOnly) {
                e.preventDefault();
                show();
              }
              if (e.key === 'Enter') {
                e.preventDefault();
                parse();
              }
              if (e.key === 'Escape' && !open) {
                flag(false);
                edit(undefined);
              }
            }}
          />
          {name && (
            <input type="hidden" name={name} disabled={disabled} value={raw} />
          )}
          {(!!value || !!draft) && !readOnly && (
            <button
              type="button"
              className="neu-date-input__clear"
              aria-label={words.clear}
              disabled={disabled}
              onClick={() => choose('')}
            >
              ×
            </button>
          )}
          <button
            type="button"
            className="neu-date-input__open"
            aria-label={words.open}
            disabled={disabled || readOnly}
            aria-expanded={open}
            aria-controls={open ? panel : undefined}
            onClick={() => (open ? close() : show())}
          >
            <svg
              className="neu-date-input__chevron"
              aria-hidden="true"
              focusable="false"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <polyline points="6 9 12 15 18 9" />
            </svg>
          </button>
          {!staticLabel && (
            <label htmlFor={field} className="neu-date-input__float-label">
              {label}
            </label>
          )}
        </div>
        {open && (
          <div
            role="dialog"
            aria-label={label}
            id={panel}
            className="neu-date-input__panel"
            style={{
              position: 'absolute',
              insetInlineStart: 0,
              width: 'min(100%,21rem)',
              maxHeight: 'min(90dvh, 40rem)',
              overflowY: 'auto',
              ...(above ? { bottom: '100%' } : { top: '100%' }),
            }}
          >
            <div className="neu-date-input__calendar">
              <div className="neu-date-input__cal-nav">
                <button
                  className="neu-date-input__cal-arrow"
                  type="button"
                  aria-label={words.previous}
                  disabled={!!min && min >= start}
                  onClick={() => move(restrict(month(cursor, -1)))}
                >
                  ‹
                </button>
                <span aria-live="polite" className="neu-date-input__cal-title">
                  {title(start, { month: 'long', year: 'numeric' })}
                </span>
                <button
                  className="neu-date-input__cal-arrow"
                  type="button"
                  aria-label={words.next}
                  disabled={!!max && max < month(start, 1)}
                  onClick={() => move(restrict(month(cursor, 1)))}
                >
                  ›
                </button>
              </div>
              <div className="neu-date-input__cal-weekdays" aria-hidden="true">
                {Array.from({ length: 7 }, (_, i) => (
                  <span key={i}>
                    {title(shift(first, i), { weekday: 'short' })}
                  </span>
                ))}
              </div>
              <div
                className="neu-date-input__cal-grid"
                role="group"
                aria-label={title(start, { month: 'long', year: 'numeric' })}
              >
                {Array.from({ length: 6 }, (_, w) => (
                  <div className="neu-date-input__cal-week" key={w}>
                    {Array.from({ length: 7 }, (_, i) => {
                      const s = shift(first, w * 7 + i);
                      return (
                        <button
                          type="button"
                          id={panel + s}
                          key={s}
                          disabled={
                            s !== restrict(s) ||
                            !s.startsWith(cursor.slice(0, 7))
                          }
                          tabIndex={s === cursor ? 0 : -1}
                          aria-pressed={value === s}
                          aria-label={title(s, { dateStyle: 'full' })}
                          className={cx(
                            'neu-date-input__cal-day',
                            s === value && 'neu-date-input__cal-day--selected',
                            !s.startsWith(cursor.slice(0, 7)) &&
                              'neu-date-input__cal-day--other',
                          )}
                          onClick={() => choose(s)}
                          onKeyDown={(e) => {
                            const direction =
                              getComputedStyle(e.currentTarget).direction ===
                              'rtl'
                                ? -1
                                : 1;
                            const shifts: Record<string, number> = {
                              ArrowDown: 7,
                              ArrowUp: -7,
                              ArrowRight: direction,
                              ArrowLeft: -direction,
                              Home: -offset(s),
                              End: 6 - offset(s),
                            };
                            const step = shifts[e.key];
                            if (step !== undefined) {
                              e.preventDefault();
                              move(restrict(shift(s, step)));
                            }
                            if (e.key === 'PageUp' || e.key === 'PageDown') {
                              e.preventDefault();
                              move(
                                restrict(month(s, e.key === 'PageUp' ? -1 : 1)),
                              );
                            }
                          }}
                        >
                          {utc(s).getUTCDate()}
                        </button>
                      );
                    })}
                  </div>
                ))}
              </div>
            </div>
            {includeTime && (
              <ClockDrum
                time={time || '00:00'}
                eu={eu}
                onChange={(next) => commit(value || cursor, next)}
              />
            )}
          </div>
        )}
        {(message || hint) && (
          <small
            className={
              message ? 'neu-date-input__error' : 'neu-date-input__hint'
            }
            id={uid + 'help'}
            role={message ? 'alert' : undefined}
          >
            {message || hint}
          </small>
        )}
      </div>
    </div>
  );
}

function ClockDrum({
  time,
  eu,
  onChange,
}: {
  time: string;
  eu: boolean;
  onChange: (value: string) => void;
}) {
  const total = Number(time.slice(0, 2)) * 60 + Number(time.slice(3, 5));
  function displayTime(delta: number) {
    const next = (total + delta + 1440) % 1440;
    return [Math.floor(next / 60), next % 60]
      .map((n) => String(n).padStart(2, '0'))
      .join(':');
  }
  function drum(hour: boolean) {
    const step = hour ? 60 : 1;
    const unit = hour ? (eu ? 'Hora' : 'Hour') : eu ? 'Minuto' : 'Minute';
    function arrow(up: boolean) {
      const label = eu
        ? unit + (up ? ' anterior' : ' siguiente')
        : (up ? 'Previous ' : 'Next ') + unit.toLowerCase();
      return (
        <button
          type="button"
          className="neu-date-input__drum-arrow"
          aria-label={label}
          onClick={() => onChange(displayTime(up ? -step : step))}
        >
          <svg
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
          >
            <polyline points={up ? '6 15 12 9 18 15' : '6 9 12 15 18 9'} />
          </svg>
        </button>
      );
    }
    return (
      <div
        className="neu-date-input__drum"
        onKeyDown={(e) => {
          if (e.key !== 'ArrowUp' && e.key !== 'ArrowDown') return;
          e.preventDefault();
          onChange(displayTime(e.key === 'ArrowUp' ? -step : step));
        }}
      >
        {arrow(true)}
        <div className="neu-date-input__drum-track">
          {[-1, 0, 1].map((offset) => {
            const next = displayTime(offset * step),
              text = hour ? next.slice(0, 2) : next.slice(3, 5);
            return offset === 0 ? (
              <span
                key={offset}
                className="neu-date-input__drum-item neu-date-input__drum-item--selected"
              >
                {text}
              </span>
            ) : (
              <button
                key={offset}
                type="button"
                tabIndex={-1}
                aria-label={unit + ' ' + text}
                className="neu-date-input__drum-item neu-date-input__drum-item--adjacent"
                onClick={() => onChange(next)}
              >
                {text}
              </button>
            );
          })}
        </div>
        {arrow(false)}
      </div>
    );
  }
  return (
    <div
      className="neu-date-input__time"
      role="group"
      aria-label={eu ? 'Elegir hora' : 'Choose time'}
    >
      {drum(true)}
      <span className="neu-date-input__time-colon">:</span>
      {drum(false)}
      <span role="status" className="neu-date-input__time-status">
        {time}
      </span>
    </div>
  );
}
