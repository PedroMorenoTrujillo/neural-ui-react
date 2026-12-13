'use client';
import { useState, type ReactNode, type Key } from 'react';
import { ToggleButtonGroup } from './toggle-button-group.js';
export function DataView<T>({
  items,
  getKey,
  renderItem,
  toolbar,
  footer,
  labels = ['List', 'Grid'],
  label,
}: {
  items: readonly T[];
  getKey: (item: T) => Key;
  renderItem: (item: T) => ReactNode;
  label: string;
  toolbar?: ReactNode;
  footer?: ReactNode;
  labels?: [string, string];
}) {
  const [mode, set] = useState(0);
  return (
    <section className="neu-data-view neu-stack">
      {toolbar}
      <ToggleButtonGroup
        label={label}
        items={labels}
        value={labels[mode]}
        onValueChange={(s) => set(labels.indexOf(s))}
      />
      <ul
        className="neu-data-view__items neu-stack"
        style={{
          padding: 0,
          listStyle: 'none',
          display: mode ? 'grid' : 'flex',
          gridTemplateColumns: 'repeat(2,minmax(0,1fr))',
        }}
      >
        {items.map((i) => (
          <li className="neu-data-view__item" key={getKey(i)}>
            {renderItem(i)}
          </li>
        ))}
      </ul>
      {footer}
    </section>
  );
}
