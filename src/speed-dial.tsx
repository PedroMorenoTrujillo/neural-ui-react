'use client';
import { useState } from 'react';
import type { MenuItem } from './menu.js';
import { Button } from './button.js';
export function SpeedDial({
  items,
  label,
}: {
  items: readonly MenuItem[];
  label: string;
}) {
  const [open, set] = useState(false);
  return (
    <div
      className="neu-stack"
      onKeyDown={(e) => {
        if (e.key === 'Escape') {
          set(false);
          e.currentTarget.querySelector('button')?.focus();
        }
      }}
    >
      <Button icon="add" aria-expanded={open} onClick={() => set(!open)}>
        {label}
      </Button>
      {open &&
        items.map((i) => (
          <Button
            variant="outline"
            key={i.id}
            disabled={i.disabled}
            onClick={() => {
              set(false);
              i.onSelect();
            }}
          >
            {i.label}
          </Button>
        ))}
    </div>
  );
}
