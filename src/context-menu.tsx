'use client';
import { useState, useRef, useEffect } from 'react';
import { Menu, type MenuProps } from './menu.js';
export function ContextMenu({ label, items }: MenuProps) {
  const [open, set] = useState(false),
    box = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (open)
      box.current
        ?.querySelector<HTMLButtonElement>('[role=menuitem]:enabled')
        ?.focus();
  }, [open]);
  return (
    <div
      ref={box}
      className="neu-floating-anchor"
      onBlur={(e) => {
        if (!e.currentTarget.contains(e.relatedTarget)) set(false);
      }}
    >
      <button
        type="button"
        className="neu-action"
        aria-haspopup="menu"
        aria-expanded={open}
        onContextMenu={(e) => {
          e.preventDefault();
          set(true);
        }}
        onClick={() => set(true)}
        onKeyDown={(e) => {
          if (e.key === 'ContextMenu' || (e.key === 'F10' && e.shiftKey)) {
            e.preventDefault();
            set(true);
          }
        }}
      >
        {label}
      </button>
      {open && (
        <div className="neu-floating neu-surface">
          <Menu
            label={label}
            items={items}
            onClose={() => {
              set(false);
              box.current?.querySelector('button')?.focus();
            }}
          />
        </div>
      )}
    </div>
  );
}
