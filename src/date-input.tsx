'use client';
import { useNeuralConfig } from './config.js';
import { calendarDay } from './calendar-day.js';

import { Icon } from './icons.js';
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

import { useState, useRef, useEffect, useLayoutEffect } from 'react';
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
  locale?: 'es' | 'en' | 'es-ES' | 'en-US' | 'fr' | 'de';
  controlSize?: 'sm' | 'md' | 'lg';
  presentation?: 'inline' | 'overlay';
  firstDayOfWeek?: number;
  invalid?: boolean;
  ariaLabel?: string;
  describedBy?: string;
  placeholder?: string;
  step?: number;
  yearRange?: number;
  dateFormat?: 'short' | 'medium' | 'long' | 'full' | 'numeric';
  labels?: Partial<DateLabels>;
  includeTime?: boolean;
  /** Civil ISO dates, HH:mm for time, and comma-separated ISO dates for multiple. */
  mode?: 'date' | 'month' | 'year' | 'range' | 'multiple' | 'time' | 'datetime';
  showWeekNumbers?: boolean;
  showMonthYearPicker?: boolean;
  showFooter?: boolean;
  endValue?: string;
  defaultEndValue?: string;
  onEndValueChange?: (value: string) => void;
  presets?: readonly { label: string; start: string; end: string }[];
  staticLabel?: boolean;
  hint?: string;
  error?: string;
  /** Civil dates (YYYY-MM-DD) unavailable for selection as days or range endpoints. */
  disabledDates?: readonly string[];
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
  locale: localeProp,
  controlSize = 'md',
  presentation = 'overlay',
  firstDayOfWeek = 1,
  invalid: externalInvalid,
  ariaLabel,
  describedBy,
  placeholder,
  step: minuteStep = 1,
  yearRange = 100,
  dateFormat = 'short',
  labels,
  hint,
  error,
  min,
  max,
  disabledDates,
  required,
  disabled,
  readOnly,
  mode = 'date',
  showWeekNumbers,
  showMonthYearPicker,
  showFooter,
  endValue,
  defaultEndValue,
  onEndValueChange,
  presets = [],
  includeTime: withTime = false,
  staticLabel = false,
  ...state
}: DateInputProps) {
  const config = useNeuralConfig();
  const locale = localeProp ?? config.locale ?? 'en';

  const eu = locale.startsWith('es'),
    dayFirst = !locale.startsWith('en'),
    inline = presentation === 'inline';
  const span = Number.isFinite(yearRange)
    ? Math.max(1, Math.min(999, Math.floor(yearRange)))
    : 12;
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
  const toggleButton = useRef<HTMLButtonElement>(null);
  const touch = useRef(false);
  const focusIntent = useRef<'edit' | 'panel' | 'restore'>('panel');
  const timeOnly = mode === 'time',
    multiple = mode === 'multiple';
  const includeTime =
    timeOnly || mode === 'datetime' || (withTime && !multiple);
  const [raw, set] = useValue(state, ''),
    dates = multiple ? raw.split(',').filter(valid) : [],
    value = multiple ? (dates[0] ?? '') : includeTime ? raw.slice(0, 10) : raw,
    time = timeOnly ? raw : includeTime ? raw.slice(11, 16) : '',
    [draft, edit] = useState<string>(),
    [invalid, flag] = useState(false),
    [cursor, move] = useState('');
  const range = mode === 'range',
    period = mode === 'year' || mode === 'month';
  const [end, setEnd] = useValue(
    {
      value: endValue,
      defaultValue: defaultEndValue,
      onValueChange: onEndValueChange,
    },
    '',
  );
  const [anchor, mark] = useState('');
  const today = calendarDay(config);
  const year = Number(cursor.slice(0, 4)),
    monthIndex = Number(cursor.slice(5, 7)) - 1;
  const pageYear = Math.floor(year / 12) * 12,
    step = mode === 'year' ? 144 : mode === 'month' ? 12 : 1;
  const [lastPresentation, setPresentation] = useState(presentation);
  if (lastPresentation !== presentation) {
    setPresentation(presentation);
    move('');
    mark('');
  }
  const open = !!cursor && !disabled && !readOnly;
  const restrict = (s: string) =>
    min && s < min ? min : max && s > max ? max : s;
  const unavailable = (day: string) =>
    !period && !timeOnly && !!disabledDates?.includes(day);
  const title = (s: string, o: Intl.DateTimeFormatOptions) =>
    utc(s).toLocaleDateString(locale, {
      timeZone: 'UTC',
      ...o,
    });
  const formatted = (s: string) =>
    !valid(s)
      ? ''
      : dateFormat === 'short'
        ? display(s, dayFirst)
        : dateFormat === 'numeric'
          ? title(s, { day: '2-digit', month: '2-digit', year: 'numeric' })
          : title(s, { dateStyle: dateFormat });
  const start = open ? cursor.slice(0, 7) + '-01' : '';
  const offset = (day: string) =>
    (utc(day).getUTCDay() +
      7 -
      Math.min(6, Math.max(0, Math.trunc(firstDayOfWeek)))) %
    7;
  const first = start ? shift(start, -offset(start)) : '';
  const message = error || (invalid ? words.invalid : undefined);
  function commit(s: string, hour = time) {
    if (timeOnly) {
      if (s && !/^([01]\d|2[0-3]):[0-5]\d$/.test(hour)) {
        flag(true);
        return;
      }
      flag(false);
      edit(undefined);
      const next = s ? hour : '';
      if (next !== raw) set(next);
      return;
    }
    if (s && (!valid(s) || s !== restrict(s) || unavailable(s))) {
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
    if (timeOnly) return commit(draft.trim(), draft.trim());
    const [day, hour, ...extra] = draft.trim().split(/,\s*|\s+/);
    const [a, b, y] = (day ?? '').split(/[./]/);
    if (!draft.trim()) return commit('');
    if (
      !a ||
      !b ||
      !y ||
      day?.split(/[./]/).length !== 3 ||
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
        (dayFirst ? b : a).padStart(2, '0') +
        '-' +
        (dayFirst ? a : b).padStart(2, '0'),
      hour,
    );
  }
  function close() {
    mark('');
    if (!inline) move('');
    else move(restrict(valid(value) ? value : today));
    // Returning focus after a selection or Escape must not reopen the popup.
    focusIntent.current = 'restore';
    // Returning to the editable input on touch would summon the IME again.
    const target = touch.current && !inline ? toggleButton : input;
    target.current?.focus({ preventScroll: true });
    focusIntent.current = 'panel';
  }
  function show(intent: 'edit' | 'panel' = 'panel') {
    if (readOnly || disabled) return;
    focusIntent.current = intent;
    move(restrict(valid(value) ? value : today));
  }
  function openForEditing() {
    if (!open && !inline && focusIntent.current !== 'restore') show('edit');
  }
  function focusCalendar() {
    if (timeOnly)
      document.getElementById(panel)?.querySelector('button')?.focus();
    else document.getElementById(panel + cursor)?.focus();
  }
  // Date, time and range panels have different heights. Keep the whole
  // surface in the available viewport and scroll its content if needed.
  useLayoutEffect(() => {
    if (!open || inline) return;
    const popup = document.getElementById(panel);
    const anchor = popup?.parentElement;
    if (!popup || !anchor) return;
    const viewport = window.visualViewport;
    const gutter = 8;
    const gap = 6;
    function place(onOpen = false) {
      if (!popup || !anchor) return;
      const root = getComputedStyle(document.documentElement);
      const rem = parseFloat(root.fontSize);
      const left = (viewport?.offsetLeft ?? 0) + gutter;
      const width =
        (viewport?.width ?? document.documentElement.clientWidth) - 2 * gutter;
      const top =
        (viewport?.offsetTop ?? 0) +
        gutter +
        (parseFloat(root.scrollPaddingTop) || 0);
      const bottom =
        (viewport?.offsetTop ?? 0) +
        (viewport?.height ?? window.innerHeight) -
        gutter -
        (parseFloat(root.scrollPaddingBottom) || 0);
      const rect = anchor.getBoundingClientRect();
      const labelHeight = Math.max(
        0,
        rect.top -
          (anchor.parentElement?.getBoundingClientRect().top ?? rect.top),
      );
      const split = includeTime && !timeOnly && !range && width >= 30 * rem;
      popup.classList.toggle('neu-date-input__panel--split', split);
      popup.classList.toggle(
        'neu-date-input__panel--compact-time',
        includeTime &&
          !timeOnly &&
          !split &&
          bottom - top - rect.height - labelHeight < 42 * rem,
      );
      const panelWidth = Math.min(
        width - gutter * 2,
        split ? 30 * rem : Math.min(Math.max(rect.width, 18 * rem), 21 * rem),
      );
      const rtl = getComputedStyle(anchor).direction === 'rtl';
      const desired =
        panelWidth > rect.width
          ? rect.left + (rect.width - panelWidth) / 2
          : rtl
            ? rect.right - panelWidth
            : rect.left;
      const x = Math.max(left, Math.min(desired, left + width - panelWidth));
      popup.style.width = panelWidth + 'px';
      popup.style.insetInlineStart =
        (rtl ? rect.right - x - panelWidth : x - rect.left) + 'px';

      const above = rect.top - labelHeight - gap - top;
      const below = bottom - rect.bottom - gap;
      const height = Math.min(
        40 * rem,
        popup.scrollHeight + popup.offsetHeight - popup.clientHeight,
      );
      const up = height > below && above > below;
      const room = up ? above : below;
      // Only move the page on first opening, never while the user is scrolling.
      // Keep the field and the popup together, even on a short phone screen.
      const needed = Math.min(
        height,
        bottom - top - rect.height - labelHeight - gap,
      );
      if (onOpen && needed > room + 1) {
        window.scrollBy({
          top: (up ? -1 : 1) * Math.ceil(needed - room),
          behavior: 'instant',
        });
        place();
        return;
      }
      popup.style.top = up ? 'auto' : 'calc(100% + ' + gap + 'px)';
      popup.style.bottom = up
        ? 'calc(100% + ' + (gap + labelHeight) + 'px)'
        : 'auto';
      popup.style.maxHeight =
        'min(40rem, ' + Math.max(0, Math.floor(room)) + 'px)';
    }
    const reposition = () => place();
    // A previous field's keyboard can still be closing on the first frame.
    const resize = () =>
      place(touch.current && focusIntent.current === 'panel');
    place(true);
    window.addEventListener('resize', resize);
    window.addEventListener('scroll', reposition, true);
    viewport?.addEventListener('resize', resize);
    viewport?.addEventListener('scroll', reposition);
    return () => {
      window.removeEventListener('resize', resize);
      window.removeEventListener('scroll', reposition, true);
      viewport?.removeEventListener('resize', resize);
      viewport?.removeEventListener('scroll', reposition);
    };
  }, [open, inline, panel, includeTime, timeOnly, range]);
  useEffect(() => {
    if (!open) {
      mark('');
      return;
    }
    // Keep the caret available for typing until the user enters the calendar.
    if (
      focusIntent.current === 'edit' &&
      document.activeElement === input.current
    )
      return;
    if (
      !inline ||
      document.getElementById(panel)?.contains(document.activeElement)
    )
      focusCalendar();
  }, [cursor, open, panel, inline, timeOnly]);
  useEffect(() => {
    if (inline && !disabled && !readOnly)
      move(restrict(valid(value) ? value : today));
    else if (inline) move('');
  }, [inline, disabled, readOnly, value, today, min, max]);
  useEffect(() => {
    if (disabled || readOnly) move('');
  }, [disabled, readOnly]);
  useEffect(() => {
    input.current?.setCustomValidity(message ?? '');
  }, [message]);
  function choose(s: string) {
    if (s && unavailable(s)) return;
    if (multiple) {
      const next = !s
        ? []
        : dates.includes(s)
          ? dates.filter((d) => d !== s)
          : [...dates, s];
      set(next.join(','));
      if (s) move(s);
      else close();
      return;
    }
    if (range) {
      if (s && !anchor) {
        mark(s);
        move(s);
        return;
      }
      setEnd(s ? (s > anchor ? s : anchor) : '');
      commit(s && s < anchor ? s : anchor && s ? anchor : '');
    } else commit(s);
    close();
  }
  return (
    <div
      className={'neu-date-input-host neu-date-input-host--' + controlSize}
      style={{ position: 'relative' }}
      onPointerDownCapture={(e) => {
        touch.current = e.pointerType === 'touch' || e.pointerType === 'pen';
      }}
      onBlur={(e) => {
        if (!e.currentTarget.contains(e.relatedTarget)) {
          if (!inline) move('');
          parse();
        }
      }}
      onKeyDown={(e) => {
        if (
          e.key === 'Escape' &&
          open &&
          (!inline || e.target !== input.current)
        ) {
          e.stopPropagation();
          e.preventDefault();
          close();
        }
      }}
    >
      {staticLabel && (
        <label
          className="neu-date-input__label"
          htmlFor={field}
          onClick={(e) => {
            if (touch.current && !inline && !readOnly && !disabled) {
              e.preventDefault();
              show();
            }
          }}
        >
          {label}
        </label>
      )}
      <div
        className={cx(
          staticLabel
            ? 'neu-date-input'
            : 'neu-date-input neu-date-input--float',
          (!!value || draft !== undefined) && 'neu-date-input--has-value',
          open && 'neu-date-input--open',
          includeTime && !timeOnly && 'neu-date-input--datetime',
          'neu-date-input--' + controlSize,
          disabled && 'neu-date-input--disabled',
          readOnly && 'neu-date-input--readonly',
          (!!message || externalInvalid) && 'neu-date-input--error',
        )}
      >
        <div
          className="neu-date-input__trigger"
          onClick={(e) => {
            if (
              e.target === e.currentTarget ||
              (e.target as Element).closest('.neu-date-input__icon')
            )
              toggleButton.current?.click();
          }}
        >
          <svg
            className="neu-date-input__icon"
            width="18"
            height="18"
            aria-hidden="true"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
            focusable="false"
          >
            {timeOnly ? (
              <>
                <circle cx="12" cy="12" r="9" /> <path d="M12 7v5l3 2" />
              </>
            ) : (
              <>
                <rect x="3" y="5" width="18" height="16" rx="2" />
                <path d="M16 3v4M8 3v4M3 11h18" />
              </>
            )}
          </svg>
          <input
            className="neu-date-input__field"
            ref={input}
            type="text"
            role="combobox"
            aria-haspopup="dialog"
            aria-controls={open ? panel : undefined}
            aria-expanded={open}
            placeholder={staticLabel || open ? placeholder : undefined}
            aria-label={ariaLabel || undefined}
            aria-invalid={externalInvalid || !!message}
            aria-describedby={
              [describedBy, (message || hint) && uid + 'help']
                .filter(Boolean)
                .join(' ') || undefined
            }
            autoComplete="off"
            disabled={disabled}
            readOnly={readOnly || range || period || multiple}
            onFocus={openForEditing}
            onPointerDown={(e) => {
              // First tap picks a date. A second tap on the text opts into typing.
              if (
                touch.current &&
                !inline &&
                !open &&
                !readOnly &&
                !disabled &&
                document.activeElement !== input.current
              )
                e.preventDefault();
            }}
            onClick={() => {
              if (!touch.current || inline) return openForEditing();
              if (!open) {
                if (
                  focusIntent.current !== 'edit' ||
                  document.activeElement !== input.current
                )
                  show();
              } else if (!readOnly && !range && !period && !multiple) {
                focusIntent.current = 'edit';
                move('');
              }
            }}
            required={required}
            id={field}
            value={
              draft ??
              (timeOnly
                ? time
                : multiple
                  ? dates.map(formatted).join(', ')
                  : (range
                      ? [formatted(value), formatted(end)]
                          .filter(Boolean)
                          .join(' – ')
                      : mode === 'year'
                        ? value.slice(0, 4)
                        : mode === 'month' && valid(value)
                          ? title(value, { month: 'long', year: 'numeric' })
                          : formatted(value)) +
                    (includeTime && value ? ', ' + (time || '00:00') : ''))
            }
            onChange={(e) => {
              edit(e.target.value);
              flag(false);
            }}
            onKeyDown={(e) => {
              if (e.key === 'Tab' && !inline) move('');
              if (e.key === 'ArrowDown' && !readOnly) {
                e.preventDefault();
                if (open) focusCalendar();
                else show();
              }
              if (e.key === 'Enter') {
                e.preventDefault();
                parse();
                if (draft !== undefined && !inline) {
                  focusIntent.current = 'panel';
                  move('');
                }
              }
              if (e.key === 'Escape') {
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
              <Icon name="close" />
            </button>
          )}
          <button
            type="button"
            ref={toggleButton}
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
              position: inline ? 'relative' : 'absolute',
              insetInlineStart: 0,
              width: inline && !range ? 'min(100%, 282px)' : 'min(100%,21rem)',
              maxHeight: 'min(90dvh, 40rem)',
              overflowY: 'auto',
            }}
          >
            {range && presets.length > 0 && (
              <div
                className="neu-drp__presets"
                role="group"
                aria-label={eu ? 'Intervalos' : 'Date ranges'}
              >
                {presets.map((p) => (
                  <button
                    type="button"
                    className="neu-drp__preset"
                    key={p.label}
                    disabled={
                      !valid(p.start) ||
                      !valid(p.end) ||
                      p.start > p.end ||
                      unavailable(p.start) ||
                      unavailable(p.end) ||
                      restrict(p.start) !== p.start ||
                      restrict(p.end) !== p.end
                    }
                    onClick={() => {
                      commit(p.start);
                      setEnd(p.end);
                      close();
                    }}
                  >
                    {p.label}
                  </button>
                ))}
              </div>
            )}
            {!timeOnly && (
              <div className="neu-date-input__calendar">
                <div className="neu-date-input__cal-nav">
                  <button
                    className="neu-date-input__cal-arrow"
                    type="button"
                    aria-label={
                      period ? (eu ? 'Anterior' : 'Previous') : words.previous
                    }
                    disabled={
                      !!min &&
                      min >=
                        (period
                          ? String(mode === 'year' ? pageYear : year).padStart(
                              4,
                              '0',
                            ) + '-01-01'
                          : start)
                    }
                    onClick={() => move(restrict(month(cursor, -step)))}
                  >
                    <svg
                      aria-hidden="true"
                      width="1em"
                      height="1em"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    >
                      <polyline points="15 6 9 12 15 18" />
                    </svg>
                  </button>
                  {!period && showMonthYearPicker ? (
                    <span className="neu-date-input__cal-title neu-date-input__cal-title--pickers">
                      <select
                        className="neu-date-input__picker"
                        aria-label={eu ? 'Mes' : 'Month'}
                        value={monthIndex}
                        onChange={(e) =>
                          move(
                            restrict(
                              month(
                                cursor,
                                Number(e.target.value) - monthIndex,
                              ),
                            ),
                          )
                        }
                      >
                        {Array.from({ length: 12 }, (_, i) => (
                          <option key={i} value={i}>
                            {title(month(start, i - monthIndex), {
                              month: 'long',
                            })}
                          </option>
                        ))}
                      </select>
                      <select
                        className="neu-date-input__picker"
                        aria-label={eu ? 'Año' : 'Year'}
                        value={year}
                        onChange={(e) =>
                          move(
                            restrict(
                              month(
                                cursor,
                                (Number(e.target.value) - year) * 12,
                              ),
                            ),
                          )
                        }
                      >
                        {Array.from(
                          { length: span * 2 + 1 },
                          (_, i) => year + i - span,
                        )
                          .filter((y) => y > 0 && y < 10000)
                          .map((y) => (
                            <option key={y} value={y}>
                              {y}
                            </option>
                          ))}
                      </select>
                    </span>
                  ) : (
                    <span
                      aria-live="polite"
                      className="neu-date-input__cal-title"
                    >
                      {mode === 'month'
                        ? year
                        : mode === 'year'
                          ? pageYear + ' – ' + (pageYear + 11)
                          : title(start, { month: 'long', year: 'numeric' })}
                    </span>
                  )}
                  <button
                    className="neu-date-input__cal-arrow"
                    type="button"
                    aria-label={
                      period ? (eu ? 'Siguiente' : 'Next') : words.next
                    }
                    disabled={
                      !!max &&
                      max <
                        (period
                          ? String(
                              mode === 'year' ? pageYear + 12 : year + 1,
                            ).padStart(4, '0') + '-01-01'
                          : month(start, 1))
                    }
                    onClick={() => move(restrict(month(cursor, step)))}
                  >
                    <svg
                      aria-hidden="true"
                      width="1em"
                      height="1em"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    >
                      <polyline points="9 6 15 12 9 18" />
                    </svg>
                  </button>
                </div>
                {period ? (
                  <div
                    role="grid"
                    aria-label={label}
                    className={
                      'neu-date-input__period-grid neu-date-input__period-grid--' +
                      mode
                    }
                  >
                    {Array.from(
                      { length: mode === 'month' ? 4 : 3 },
                      (_, r) => {
                        const cols = mode === 'month' ? 3 : 4;
                        return (
                          <div
                            role="row"
                            className="neu-date-input__period-row"
                            key={r}
                          >
                            {Array.from({ length: cols }, (_, c) => {
                              const i = r * cols + c,
                                y = mode === 'month' ? year : pageYear + i;
                              const date =
                                String(y).padStart(4, '0') +
                                '-' +
                                (mode === 'month'
                                  ? String(i + 1).padStart(2, '0')
                                  : '01') +
                                '-01';
                              const prefix = date.slice(
                                  0,
                                  mode === 'month' ? 7 : 4,
                                ),
                                focus = cursor.startsWith(prefix),
                                selected = value.startsWith(prefix);
                              const text =
                                mode === 'month'
                                  ? title(date, { month: 'short' })
                                  : String(y);
                              return (
                                <button
                                  role="gridcell"
                                  type="button"
                                  key={i}
                                  className="neu-date-input__period-cell"
                                  data-civil-month={
                                    mode === 'month' ? i + 1 : undefined
                                  }
                                  data-civil-year={
                                    mode === 'year' ? y : undefined
                                  }
                                  id={focus ? panel + cursor : undefined}
                                  tabIndex={focus ? 0 : -1}
                                  aria-selected={selected}
                                  disabled={!restrict(date).startsWith(prefix)}
                                  onClick={() => choose(restrict(date))}
                                  onKeyDown={(e) => {
                                    const direction =
                                      getComputedStyle(e.currentTarget)
                                        .direction === 'rtl'
                                        ? -1
                                        : 1;
                                    const shifts: Record<string, number> = {
                                      ArrowDown: cols,
                                      ArrowUp: -cols,
                                      ArrowRight: direction,
                                      ArrowLeft: -direction,
                                      Home: -c,
                                      End: cols - c - 1,
                                      PageDown: 12,
                                      PageUp: -12,
                                    };
                                    const delta = shifts[e.key];
                                    if (delta !== undefined) {
                                      e.preventDefault();
                                      move(
                                        restrict(
                                          month(
                                            cursor,
                                            delta * (mode === 'month' ? 1 : 12),
                                          ),
                                        ),
                                      );
                                    }
                                  }}
                                >
                                  {text}
                                </button>
                              );
                            })}
                          </div>
                        );
                      },
                    )}
                  </div>
                ) : (
                  <>
                    <div
                      className={cx(
                        'neu-date-input__cal-weekdays',
                        showWeekNumbers &&
                          'neu-date-input__cal-weekdays--numbered',
                      )}
                      aria-hidden="true"
                    >
                      {showWeekNumbers && <span>#</span>}
                      {Array.from({ length: 7 }, (_, i) => (
                        <span key={i}>
                          {title(shift(first, i), { weekday: 'short' })}
                        </span>
                      ))}
                    </div>
                    <div
                      className={cx(
                        'neu-date-input__cal-grid',
                        showWeekNumbers && 'neu-date-input__cal-grid--numbered',
                      )}
                      role="grid"
                      aria-multiselectable={multiple || undefined}
                      aria-label={title(start, {
                        month: 'long',
                        year: 'numeric',
                      })}
                    >
                      {Array.from({ length: 6 }, (_, w) => (
                        <div
                          className="neu-date-input__cal-week"
                          role="row"
                          key={w}
                        >
                          {showWeekNumbers && (
                            <span
                              aria-hidden="true"
                              className="neu-date-input__week-number"
                            >
                              {(() => {
                                const thursday = shift(first, w * 7 + 3);
                                return (
                                  1 +
                                  Math.floor(
                                    (utc(thursday).getTime() -
                                      utc(
                                        thursday.slice(0, 4) + '-01-01',
                                      ).getTime()) /
                                      604800000,
                                  )
                                );
                              })()}
                            </span>
                          )}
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
                                role="gridcell"
                                data-civil-date={s}
                                // Keep excluded dates reachable with arrow keys so the reason for an unavailable day can be announced.
                                aria-disabled={unavailable(s) || undefined}
                                style={
                                  unavailable(s)
                                    ? {
                                        textDecoration: 'line-through',
                                        cursor: 'not-allowed',
                                      }
                                    : undefined
                                }
                                aria-selected={
                                  multiple
                                    ? dates.includes(s)
                                    : value === s || (range && end === s)
                                }
                                aria-current={today === s ? 'date' : undefined}
                                aria-label={title(s, { dateStyle: 'full' })}
                                className={cx(
                                  'neu-date-input__cal-day',
                                  today === s &&
                                    'neu-date-input__cal-day--today',
                                  range &&
                                    (anchor || value) === s &&
                                    'neu-drp__cell--range-start',
                                  range &&
                                    !anchor &&
                                    end === s &&
                                    'neu-drp__cell--range-end',
                                  range &&
                                    !anchor &&
                                    value &&
                                    value < s &&
                                    s < end &&
                                    'neu-drp__cell--in-range',
                                  (multiple
                                    ? dates.includes(s)
                                    : s === value) &&
                                    'neu-date-input__cal-day--selected',
                                  !s.startsWith(cursor.slice(0, 7)) &&
                                    'neu-date-input__cal-day--other',
                                )}
                                onClick={() => choose(s)}
                                onKeyDown={(e) => {
                                  const direction =
                                    getComputedStyle(e.currentTarget)
                                      .direction === 'rtl'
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
                                  if (
                                    e.key === 'PageUp' ||
                                    e.key === 'PageDown'
                                  ) {
                                    e.preventDefault();
                                    move(
                                      restrict(
                                        month(s, e.key === 'PageUp' ? -1 : 1),
                                      ),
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
                  </>
                )}
                {showFooter && (
                  <div className="neu-date-input__cal-footer">
                    <button
                      type="button"
                      className="neu-date-input__cal-footer-btn"
                      onClick={() => choose('')}
                    >
                      {words.clear}
                    </button>
                    <button
                      type="button"
                      className="neu-date-input__cal-footer-btn neu-date-input__cal-footer-btn--today"
                      disabled={today !== restrict(today) || unavailable(today)}
                      onClick={() => choose(today)}
                    >
                      {eu ? 'Hoy' : 'Today'}
                    </button>
                  </div>
                )}
                {range && (
                  <p
                    className="neu-date-input__range-announcement"
                    aria-live="polite"
                  >
                    {anchor
                      ? formatted(anchor) +
                        (eu
                          ? ' · Selecciona la fecha final'
                          : ' · Select end date')
                      : eu
                        ? 'Selecciona la fecha inicial'
                        : 'Select start date'}
                  </p>
                )}
              </div>
            )}
            {includeTime && (
              <ClockDrum
                minuteStep={
                  Number.isFinite(minuteStep)
                    ? Math.max(1, Math.min(60, Math.floor(minuteStep)))
                    : 1
                }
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
  minuteStep,
  time,
  eu,
  onChange,
}: {
  minuteStep: number;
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
    const step = hour ? 60 : minuteStep;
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
