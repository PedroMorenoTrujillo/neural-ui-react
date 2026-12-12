'use client';
import type { ReactNode } from 'react';
export function Toolbar({
  label,
  children,
}: {
  label: string;
  children: ReactNode;
}) {
  return (
    <div
      role="toolbar"
      aria-label={label}
      className="neu-toolbar neu-toolbar--md neu-toolbar--neutral neu-toolbar--soft neu-row"
      onKeyDown={(e) => {
        if (!['ArrowLeft', 'ArrowRight', 'Home', 'End'].includes(e.key)) return;
        const buttons = Array.from(
            e.currentTarget.querySelectorAll('button:enabled'),
          ) as HTMLButtonElement[],
          i = buttons.indexOf(e.target as HTMLButtonElement);
        if (i < 0) return;
        e.preventDefault();
        const step =
          (e.key === 'ArrowRight' ? 1 : -1) *
          (getComputedStyle(e.currentTarget).direction === 'rtl' ? -1 : 1);
        buttons[
          e.key === 'Home'
            ? 0
            : e.key === 'End'
              ? buttons.length - 1
              : (i + step + buttons.length) % buttons.length
        ]?.focus();
      }}
    >
      {children}
    </div>
  );
}
