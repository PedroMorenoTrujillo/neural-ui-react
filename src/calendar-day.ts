import type { NeuralConfig } from './config.js';

export function calendarDay({ now, timeZone }: NeuralConfig) {
  const date = new Date(now ?? Date.now());
  if (!timeZone)
    return [
      date.getFullYear(),
      String(date.getMonth() + 1).padStart(2, '0'),
      String(date.getDate()).padStart(2, '0'),
    ].join('-');
  const parts = new Intl.DateTimeFormat('en-US', {
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    timeZone,
  }).formatToParts(date);
  return ['year', 'month', 'day']
    .map((name) => parts.find((p) => p.type === name)?.value)
    .join('-');
}
