const minute = 60000,
  day = 1440 * minute;
export function calendarDate(date: string, days: number) {
  return new Date(Date.parse(date + 'T00:00:00Z') + day * days)
    .toISOString()
    .slice(0, 10);
}
export function localMinute(timestamp: number, zone: string) {
  const formatter = new Intl.DateTimeFormat('en-CA', {
    timeZone: zone,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    hourCycle: 'h23',
  });
  const fields = Object.fromEntries(
    formatter.formatToParts(timestamp).map((x) => [x.type, x.value]),
  );
  return (
    fields.year +
    '-' +
    fields.month +
    '-' +
    fields.day +
    'T' +
    fields.hour +
    ':' +
    fields.minute
  );
}
/** Resolve a wall-clock minute without silently advancing through a DST gap. */
export function appointmentInstant(
  civil: string,
  zone: string,
  original?: number,
): number | null {
  const target = Date.parse(civil + ':00Z');
  if (!Number.isFinite(target)) return null;
  if (original !== undefined && localMinute(original, zone) === civil)
    return original;
  const candidates = new Set<number>();
  for (const delta of [-day, 0, day]) {
    const sample = target + delta;
    const offset = Date.parse(localMinute(sample, zone) + ':00Z') - sample;
    const candidate = target - offset;
    if (localMinute(candidate, zone) === civil) candidates.add(candidate);
  }
  return candidates.size ? Math.min(...candidates) : null;
}
export type TimedAppointment = {
  id: string;
  title: string;
  start: number;
  end: number;
};
export type WeeklySeries = {
  id: string;
  title: string;
  firstDate: string;
  until?: string;
  time: string;
  duration: number;
  timeZone: string;
  exceptions?: Readonly<Record<string, TimedAppointment | null>>;
};
export function weeklyAppointments(
  series: WeeklySeries,
  from: string,
  days: number,
  zone: string,
) {
  const result: (TimedAppointment & {
    seriesId: string;
    originalDate: string;
  })[] = [];
  const end = calendarDate(from, days);
  function add(event: TimedAppointment, originalDate: string) {
    const date = localMinute(event.start, zone).slice(0, 10);
    if (date >= from && date < end)
      result.push({ ...event, seriesId: series.id, originalDate });
  }
  for (const [date, override] of Object.entries(series.exceptions ?? {}))
    if (override) add(override, date);
  for (let index = -2; index < days + 2; index++) {
    const date = calendarDate(from, index);
    if (
      date < series.firstDate ||
      (series.until && date > series.until) ||
      Object.hasOwn(series.exceptions ?? {}, date)
    )
      continue;
    if ((Date.parse(date) - Date.parse(series.firstDate)) % (7 * day) !== 0)
      continue;
    const start = appointmentInstant(date + 'T' + series.time, series.timeZone);
    if (start !== null)
      add(
        {
          id: series.id + '@' + date,
          title: series.title,
          start,
          end: start + series.duration * minute,
        },
        date,
      );
  }
  return result;
}
