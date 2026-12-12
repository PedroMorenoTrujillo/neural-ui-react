'use client';
import { useState, useRef, useId } from 'react';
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
  const trigger = useRef<HTMLButtonElement>(null),
    id = useId();
  function close() {
    set(false);
    trigger.current?.focus();
  }
  return (
    <div
      className="neu-stack"
      onBlur={(e) => {
        if (!e.currentTarget.contains(e.relatedTarget)) set(false);
      }}
      onKeyDown={(e) => {
        if (!open) return;
        if (e.key === 'Escape') {
          e.preventDefault();
          close();
          return;
        }
        if (!['Home', 'End', 'ArrowUp', 'ArrowDown'].includes(e.key)) return;
        e.preventDefault();
        const buttons = Array.from(
          e.currentTarget.querySelectorAll<HTMLButtonElement>(
            '[role=group] button:enabled',
          ),
        );
        const i = buttons.indexOf(e.target as HTMLButtonElement),
          n = buttons.length;
        const next =
          e.key === 'Home'
            ? 0
            : e.key === 'End'
              ? n - 1
              : i < 0
                ? e.key === 'ArrowDown'
                  ? 0
                  : n - 1
                : (i + n + (e.key === 'ArrowDown' ? 1 : -1)) % n;
        buttons[next]?.focus();
      }}
    >
      <Button
        ref={trigger}
        aria-controls={open ? id : undefined}
        icon="add"
        aria-expanded={open}
        onClick={() => set(!open)}
      >
        {label}
      </Button>
      {open && (
        <div role="group" id={id} aria-label={label} className="neu-stack">
          {items.map((i) => (
            <Button
              variant="outline"
              key={i.id}
              disabled={i.disabled}
              onClick={() => {
                close();
                i.onSelect();
              }}
            >
              {i.label}
            </Button>
          ))}
        </div>
      )}
    </div>
  );
}
