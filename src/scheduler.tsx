'use client';
import { useNeuralConfig } from './config.js';

import { useId, useState, useRef, useEffect } from 'react';
import { Button } from './button.js';
import {
  appointmentInstant,
  calendarDate,
  localMinute,
  weeklyAppointments,
  type TimedAppointment,
  type WeeklySeries,
} from './appointment-time.js';
export {
  appointmentInstant,
  localMinute,
  weeklyAppointments,
  type TimedAppointment,
  type WeeklySeries,
} from './appointment-time.js';
export type Appointment = {
  id: string;
  date: string;
  time: string;
  title: string;
};
type Occurrence = TimedAppointment & {
  seriesId?: string;
  originalDate?: string;
};
export type SchedulerChange =
  | { type: 'create'; event: Omit<TimedAppointment, 'id'> }
  | { type: 'update'; event: TimedAppointment }
  | { type: 'remove'; id: string };
export type SchedulerProps = {
  date: string;
  timeZone?: string;
  locale?: 'es' | 'en';
  label: string;
  renderEvent?: (event: TimedAppointment) => React.ReactNode;
  events: readonly (Appointment | TimedAppointment)[];
  series?: readonly WeeklySeries[];
  view?: 'day' | 'week';
  readOnly?: boolean;
  onSelect?: (event: Appointment) => void;
  onDateChange?: (date: string) => void;
  onViewChange?: (view: 'day' | 'week') => void;
  onEventChange?: (proposal: SchedulerChange) => void;
  onSeriesChange?: (series: WeeklySeries) => void;
};
type Draft = {
  original?: Occurrence;
  title: string;
  start: string;
  duration: number;
  whole: boolean;
};
export function Scheduler({
  renderEvent,
  date,
  locale: localeProp,
  label,
  timeZone: timeZoneProp,
  events,
  series = [],
  view,
  readOnly = false,
  onDateChange,
  onViewChange,
  onSelect,
  onEventChange,
  onSeriesChange,
}: SchedulerProps) {
  const config = useNeuralConfig();
  const locale =
    localeProp ?? (config.locale?.toLowerCase().startsWith('es') ? 'es' : 'en');
  const timeZone = timeZoneProp ?? config.timeZone ?? 'UTC';

  const es = locale === 'es',
    uid = useId(),
    [anchor, move] = useState(date),
    [mode, changeMode] = useState<'day' | 'week'>('week'),
    [draft, edit] = useState<Draft>(),
    [invalid, alert] = useState(false);
  const titleInput = useRef<HTMLInputElement>(null),
    returnTo = useRef<HTMLElement | null>(null),
    toolbar = useRef<HTMLButtonElement>(null);
  const active = onDateChange ? date : anchor,
    layout = view ?? mode,
    days = layout === 'week' ? 7 : 1;
  const t = (a: string, b: string) => (es ? a : b);
  function navigate(delta: number) {
    const next = calendarDate(active, delta);
    move(next);
    onDateChange?.(next);
  }
  function change(next: 'day' | 'week') {
    changeMode(next);
    onViewChange?.(next);
  }
  const appointments: Occurrence[] = events.flatMap((event) => {
    if ('start' in event) return [event];
    const start = appointmentInstant(event.date + 'T' + event.time, timeZone);
    return start === null ? [] : [{ ...event, start, end: start + 1800000 }];
  });
  for (const rule of series)
    appointments.push(...weeklyAppointments(rule, active, days, timeZone));
  const items = appointments
    .sort((a, b) => a.start - b.start)
    .map((event) => ({
      event,
      start: localMinute(event.start, timeZone),
      end: localMinute(event.end, timeZone),
    }));
  function begin(target: HTMLElement, day: string, event?: Occurrence) {
    returnTo.current = target;
    alert(false);
    edit({
      original: event,
      title: event?.title ?? '',
      duration: event ? Math.round((event.end - event.start) / 60000) : 30,
      start: event ? localMinute(event.start, timeZone) : day + 'T09:00',
      whole: false,
    });
  }
  useEffect(() => {
    if (draft) titleInput.current?.focus();
    else if (returnTo.current) {
      (returnTo.current.isConnected
        ? returnTo.current
        : toolbar.current
      )?.focus();
      returnTo.current = null;
    }
  }, [!!draft]);
  function save(remove = false) {
    if (!draft || readOnly) return;
    const original = draft.original,
      rule = series.find((x) => x.id === original?.seriesId);
    const start = appointmentInstant(draft.start, timeZone, original?.start);
    if (
      !remove &&
      (start === null ||
        !draft.title.trim() ||
        draft.duration < 1 ||
        !Number.isFinite(draft.duration))
    ) {
      alert(true);
      return;
    }
    const event = {
      title: draft.title.trim(),
      start: start ?? 0,
      end: (start ?? 0) + draft.duration * 60000,
    };
    if (rule && original?.originalDate) {
      if (draft.whole && !remove)
        onSeriesChange?.({
          ...rule,
          title: event.title,
          time: localMinute(event.start, rule.timeZone).slice(11),
          duration: draft.duration,
        });
      else
        onSeriesChange?.({
          ...rule,
          exceptions: {
            ...rule.exceptions,
            [original.originalDate]: remove
              ? null
              : { ...event, id: original.id },
          },
        });
    } else if (remove && original)
      onEventChange?.({ type: 'remove', id: original.id });
    else if (original)
      onEventChange?.({ type: 'update', event: { ...event, id: original.id } });
    else onEventChange?.({ type: 'create', event });
    edit(undefined);
  }
  const add = t('Añadir cita', 'Add appointment'),
    editLabel = t('Editar', 'Edit');
  return (
    <section className="neu-scheduler" aria-label={label}>
      <div className="neu-scheduler__toolbar">
        <Button
          ref={toolbar}
          size="sm"
          variant="outline"
          onClick={() => navigate(-days)}
        >
          {t('Anterior', 'Previous')}
        </Button>
        <Button size="sm" variant="outline" onClick={() => navigate(days)}>
          {t('Siguiente', 'Next')}
        </Button>
        <Button
          size="sm"
          variant="outline"
          aria-pressed={layout === 'day'}
          onClick={() => change('day')}
        >
          {t('Día', 'Day')}
        </Button>
        <Button
          size="sm"
          variant="outline"
          aria-pressed={layout === 'week'}
          onClick={() => change('week')}
        >
          {t('Semana', 'Week')}
        </Button>
      </div>
      {draft && !readOnly && (
        <form
          className="neu-scheduler__editor"
          aria-label={draft.original ? editLabel : add}
          onSubmit={(e) => {
            e.preventDefault();
            save();
          }}
          onKeyDown={(e) => {
            if (e.key === 'Escape') {
              e.preventDefault();
              edit(undefined);
            }
          }}
        >
          <label>
            {t('Título', 'Title')}
            <input
              ref={titleInput}
              className="neu-control"
              required
              value={draft.title}
              onChange={(e) => edit({ ...draft, title: e.target.value })}
            />
          </label>
          <label>
            {t('Inicio', 'Start')} · {timeZone}
            <input
              type="datetime-local"
              className="neu-control"
              required
              value={draft.start}
              onChange={(e) => edit({ ...draft, start: e.target.value })}
            />
          </label>
          <label>
            {t('Duración en minutos', 'Minutes')}
            <input
              type="number"
              className="neu-control"
              min={1}
              required
              value={draft.duration || ''}
              onChange={(e) =>
                edit({ ...draft, duration: e.target.valueAsNumber })
              }
            />
          </label>
          {draft.original?.seriesId && (
            <label>
              <input
                type="checkbox"
                checked={draft.whole}
                onChange={(e) => edit({ ...draft, whole: e.target.checked })}
              />
              {t('Toda la serie', 'Whole series')}
            </label>
          )}
          {invalid && (
            <p role="alert" className="neu-scheduler__notice">
              {t(
                'Revisa el título, la duración y la hora local.',
                'Check title, duration and local time.',
              )}
            </p>
          )}
          <div className="neu-scheduler__actions">
            <Button size="sm" type="submit">
              {t('Guardar', 'Save')}
            </Button>
            <Button size="sm" variant="outline" onClick={() => edit(undefined)}>
              {t('Cancelar', 'Cancel')}
            </Button>
            {draft.original && !draft.whole && (
              <Button
                size="sm"
                variant="ghost"
                tone="danger"
                onClick={() => save(true)}
              >
                {draft.original.seriesId
                  ? t('Omitir esta cita', 'Skip this appointment')
                  : t('Eliminar', 'Delete')}
              </Button>
            )}
          </div>
        </form>
      )}
      {Array.from({ length: days }, (_, i) => {
        const day = calendarDate(active, i),
          matches = items.filter((x) => x.start.slice(0, 10) === day);
        return (
          <section
            key={day}
            aria-labelledby={uid + day}
            className="neu-scheduler__day"
          >
            <h3 id={uid + day}>
              {new Intl.DateTimeFormat(locale, {
                timeZone: 'UTC',
                dateStyle: 'full',
              }).format(new Date(day + 'T00:00:00Z'))}
            </h3>
            {!readOnly && onEventChange && (
              <Button
                className="neu-scheduler__add"
                size="sm"
                variant="outline"
                onClick={(e) => begin(e.currentTarget, day)}
              >
                {add}
              </Button>
            )}
            {matches.length ? (
              <ul>
                {matches.map(({ event, start, end }) => (
                  <li key={event.id}>
                    <strong>{renderEvent?.(event) ?? event.title}</strong>{' '}
                    <time dateTime={new Date(event.start).toISOString()}>
                      {start.slice(11)}–{end.slice(11)}
                    </time>
                    {!readOnly &&
                    (event.seriesId ? onSeriesChange : onEventChange) ? (
                      <Button
                        size="sm"
                        variant="outline"
                        aria-label={editLabel + ' ' + event.title}
                        onClick={(e) => begin(e.currentTarget, day, event)}
                      >
                        {editLabel}
                      </Button>
                    ) : onSelect ? (
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() =>
                          onSelect({
                            id: event.id,
                            date: day,
                            time: start.slice(11),
                            title: event.title,
                          })
                        }
                      >
                        {t('Abrir', 'Open')} {event.title}
                      </Button>
                    ) : null}
                  </li>
                ))}
              </ul>
            ) : (
              <div>{t('Sin citas', 'No appointments')}</div>
            )}
          </section>
        );
      })}
    </section>
  );
}
