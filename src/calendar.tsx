'use client';
import { useNeuralConfig } from './config.js';
import { calendarDay } from './calendar-day.js';

import { useState } from 'react';
import { useValue } from './use-value.js';
import type { State } from './shared.js';
export type CalendarEvent = {
  id: string;
  date: string;
  title: string;
  meta?: string;
  description?: string;
  tone?: 'brand' | 'neutral' | 'info' | 'success' | 'warning' | 'danger';
};
export type CalendarProps = State<string> & {
  renderEvent?: (event: CalendarEvent) => React.ReactNode;
  month: string;
  locale?: string;
  previous?: string;
  next?: string;
  todayLabel?: string;
  today?: string;
  firstDayOfWeek?: number;
  showHeader?: boolean;
  events?: readonly CalendarEvent[];
  maxVisibleEvents?: number;
  onEventClick?: (event: CalendarEvent) => void;
  view?: 'month' | 'week' | 'day';
  onMonthChange?: (month: string) => void;
};
const iso = (d: Date) => d.toISOString().slice(0, 10);
const utc = (s: string) => new Date(s + 'T00:00:00Z');
function shift(d: Date, days: number) {
  const copy = new Date(d);
  copy.setUTCDate(copy.getUTCDate() + days);
  return copy;
}
export function Calendar({
  renderEvent,
  month,
  locale: localeProp,
  previous,
  next,
  todayLabel,
  today: todayProp,
  firstDayOfWeek = 1,
  showHeader = true,
  events = [],
  maxVisibleEvents = 3,
  onEventClick,
  view = 'month',
  onMonthChange,
  ...state
}: CalendarProps) {
  const config = useNeuralConfig();
  const locale = localeProp ?? config.locale ?? 'en';

  const today =
    todayProp ?? (config.now === undefined ? undefined : calendarDay(config));
  const [selected, set] = useValue(state, ''),
    [page, browse] = useState<{ base: string; value: string }>();
  const es = locale.startsWith('es'),
    anchor = page?.base === month ? page.value : month + '-01',
    base = utc(anchor);
  if (!Number.isFinite(base.valueOf()))
    throw new RangeError('Calendar requires a valid YYYY-MM month');
  const week = view === 'week',
    monthly = view === 'month',
    first = utc(anchor.slice(0, 7) + '-01'),
    active =
      selected && (!monthly || selected.slice(0, 7) === anchor.slice(0, 7))
        ? utc(selected)
        : base;
  const start = monthly ? first : active,
    offset = (start.getUTCDay() - firstDayOfWeek + 7) % 7;
  const format = (d: Date, opts: Intl.DateTimeFormatOptions) =>
    new Intl.DateTimeFormat(locale, { ...opts, timeZone: 'UTC' }).format(d);
  const dateTitle = (d: Date) =>
    format(d, { weekday: 'long', day: 'numeric', month: 'long' });
  function visit(value: string, choose: boolean) {
    browse({ base: month, value });
    if (choose) set(value);
    if (value.slice(0, 7) !== anchor.slice(0, 7))
      onMonthChange?.(value.slice(0, 7));
  }
  function step(dir: number) {
    if (monthly) {
      const d = new Date(first);
      d.setUTCMonth(d.getUTCMonth() + dir);
      visit(iso(d), false);
    } else visit(iso(shift(active, (week ? 7 : 1) * dir)), true);
  }
  function now() {
    visit(today ?? calendarDay(config), true);
  }
  function eventItem(event: CalendarEvent, compact = false) {
    const classes =
      'neu-calendar__event neu-calendar__event--' +
      (event.tone ?? 'brand') +
      (compact ? ' neu-calendar__event--compact' : '');
    const content = (
      <>
        <span className="neu-calendar__event-title">
          {renderEvent?.(event) ?? event.title}
        </span>
        {event.meta && (
          <span className="neu-calendar__event-meta">{event.meta}</span>
        )}
      </>
    );
    return onEventClick ? (
      <button
        key={event.id}
        type="button"
        className={classes}
        onClick={() => onEventClick(event)}
      >
        {content}
      </button>
    ) : (
      <div key={event.id} className={classes}>
        {content}
      </div>
    );
  }
  const emptyLabel = es ? 'Sin eventos' : 'No events';
  const dayEvents = events.filter((e) => e.date === iso(active));
  return (
    <div
      className={'neu-calendar neu-calendar--' + view}
      style={{ width: '100%' }}
    >
      {showHeader && (
        <header className="neu-calendar__header">
          <h3 className="neu-calendar__title" aria-live="polite">
            {format(monthly ? base : active, {
              month: 'long',
              year: 'numeric',
            })}
          </h3>
          <div className="neu-calendar__nav">
            <button
              type="button"
              className="neu-calendar__nav-btn"
              aria-label={previous ?? (es ? 'Anterior' : 'Previous')}
              onClick={() => step(-1)}
            >
              <svg
                width="1em"
                height="1em"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden="true"
                focusable="false"
              >
                <path d="m15 18-6-6 6-6" />
              </svg>
            </button>
            <button type="button" className="neu-calendar__today" onClick={now}>
              {todayLabel ?? (es ? 'Hoy' : 'Today')}
            </button>
            <button
              type="button"
              className="neu-calendar__nav-btn"
              aria-label={next ?? (es ? 'Siguiente' : 'Next')}
              onClick={() => step(1)}
            >
              <svg
                width="1em"
                height="1em"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden="true"
                focusable="false"
              >
                <path d="m9 18 6-6-6-6" />
              </svg>
            </button>
          </div>
        </header>
      )}
      {view !== 'day' && (
        <div className="neu-calendar__viewport">
          <div className="neu-calendar__weekdays">
            {Array.from({ length: 7 }, (_, i) => (
              <div className="neu-calendar__weekday" key={i}>
                {format(shift(start, i - offset), { weekday: 'short' })}
              </div>
            ))}
          </div>
          <div
            className={
              week ? 'neu-calendar__week-grid' : 'neu-calendar__month-grid'
            }
          >
            {Array.from({ length: week ? 7 : 42 }, (_, i) => {
              const d = shift(start, i - offset),
                key = iso(d),
                outside = monthly && d.getUTCMonth() !== first.getUTCMonth(),
                items = events.filter((x) => x.date === key);
              const limit = Math.max(0, maxVisibleEvents);
              const label =
                (week
                  ? d.getUTCDate() +
                    ' ' +
                    format(d, { month: 'short' }) +
                    ', ' +
                    format(d, { weekday: 'long' })
                  : dateTitle(d)) +
                ', ' +
                items.length +
                ' ' +
                (es ? 'evento' : 'event') +
                (items.length === 1 ? '' : 's');
              return (
                <article
                  key={key}
                  aria-label={label}
                  className={
                    (week ? 'neu-calendar__week-day' : 'neu-calendar__day') +
                    (outside ? ' neu-calendar__day--outside' : '') +
                    (key === selected ? ' neu-calendar__day--selected' : '') +
                    (key === today ? ' neu-calendar__day--today' : '')
                  }
                >
                  {week ? (
                    <button
                      type="button"
                      className="neu-calendar__week-head neu-calendar__day-select"
                      aria-label={label}
                      aria-current={key === today ? 'date' : undefined}
                      aria-pressed={key === selected}
                      onClick={() => visit(key, true)}
                    >
                      <span className="neu-calendar__day-number">
                        {d.getUTCDate()}
                      </span>{' '}
                      <span className="neu-calendar__week-date">
                        {format(d, { month: 'short' })}
                      </span>
                    </button>
                  ) : (
                    <div className="neu-calendar__day-top">
                      <button
                        type="button"
                        className="neu-calendar__day-select"
                        aria-current={key === today ? 'date' : undefined}
                        aria-pressed={key === selected}
                        onClick={() => visit(key, true)}
                      >
                        <span className="neu-calendar__day-number">
                          {d.getUTCDate()}
                        </span>
                        <span className="neu-calendar__sr-only">
                          {format(d, { month: 'long', year: 'numeric' })}
                        </span>
                        {items.length > 0 && (
                          <span className="neu-calendar__day-count">
                            {items.length}
                            <span className="neu-calendar__sr-only">
                              {es ? ' evento' : ' event'}
                              {items.length === 1 ? '' : 's'}
                            </span>
                          </span>
                        )}
                      </button>
                    </div>
                  )}
                  <div
                    className={
                      week
                        ? 'neu-calendar__week-events'
                        : 'neu-calendar__event-list'
                    }
                  >
                    {week && !items.length && (
                      <p className="neu-calendar__empty">{emptyLabel}</p>
                    )}
                    {items.slice(0, limit).map((e) => eventItem(e, !week))}
                    {items.length > limit && (
                      <button
                        type="button"
                        className="neu-calendar__more neu-calendar__more--summary"
                        onClick={() => visit(key, true)}
                      >
                        +{items.length - limit}
                      </button>
                    )}
                  </div>
                </article>
              );
            })}
          </div>
        </div>
      )}
      <section
        tabIndex={-1}
        aria-live="polite"
        className="neu-calendar__agenda"
        aria-label={dateTitle(active)}
      >
        <div className="neu-calendar__agenda-header">
          <h4 className="neu-calendar__agenda-title">{dateTitle(active)}</h4>
          <span className="neu-calendar__agenda-count">
            {dayEvents.length} {es ? 'evento' : 'event'}
            {dayEvents.length === 1 ? '' : 's'}
          </span>
        </div>
        {!dayEvents.length ? (
          <p className="neu-calendar__agenda-empty">{emptyLabel}</p>
        ) : (
          <div className="neu-calendar__agenda-list">
            {dayEvents.map((e) => (
              <div key={e.id} className="neu-calendar__agenda-event">
                {eventItem(e)}
                {e.description && (
                  <p className="neu-calendar__event-description">
                    {e.description}
                  </p>
                )}
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
