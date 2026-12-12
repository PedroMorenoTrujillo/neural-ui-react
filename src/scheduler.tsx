'use client';
import { useState } from 'react';
export type Appointment = {
  id: string;
  date: string;
  time: string;
  title: string;
};
export function Scheduler({
  date,
  events,
  label,
  onSelect,
}: {
  date: string;
  events: readonly Appointment[];
  label: string;
  onSelect: (e: Appointment) => void;
}) {
  const [day, set] = useState(date);
  return (
    <div className="neu-stack">
      <label>
        {label}{' '}
        <input
          className="neu-control"
          type="date"
          value={day}
          onChange={(e) => set(e.target.value)}
        />
      </label>
      {events
        .filter((e) => e.date === day)
        .sort((a, b) => a.time.localeCompare(b.time))
        .map((e) => (
          <button
            type="button"
            className="neu-action"
            key={e.id}
            onClick={() => onSelect(e)}
          >
            <time>{e.time}</time>
            {e.title}
          </button>
        ))}
    </div>
  );
}
