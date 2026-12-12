'use client';
import { useState } from 'react';
export function SavedViews<T>({
  value,
  label,
  save = 'Save',
  onApply,
}: {
  value: T;
  label: string;
  save?: string;
  onApply: (v: T) => void;
}) {
  const [views, set] = useState<{ name: string; value: T }[]>([]),
    [name, edit] = useState('');
  return (
    <div className="neu-stack">
      <form
        className="neu-row"
        onSubmit={(e) => {
          e.preventDefault();
          if (!name.trim()) return;
          set([...views.filter((v) => v.name !== name), { name, value }]);
          edit('');
        }}
      >
        <input
          className="neu-control"
          value={name}
          onChange={(e) => edit(e.target.value)}
          aria-label={label}
          placeholder={label}
        />
        <button className="neu-action">{save}</button>
      </form>
      {views.map((v) => (
        <button
          type="button"
          className="neu-action"
          key={v.name}
          onClick={() => onApply(v.value)}
        >
          {v.name}
        </button>
      ))}
    </div>
  );
}
