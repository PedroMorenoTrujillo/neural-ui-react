'use client';
import { useId, type ReactNode } from 'react';
import { useValue } from './use-value.js';
import type { State } from './shared.js';
export function Panel({
  collapsible = true,
  title,
  children,
  expand = 'Expand',
  collapse = 'Collapse',
  ...state
}: State<boolean> & {
  collapsible?: boolean;
  title: string;
  children: ReactNode;
  expand?: string;
  collapse?: string;
}) {
  const id = useId(),
    [open, set] = useValue(state, true);
  return (
    <section className="neu-panel__surface">
      <header className="neu-panel__header">
        <h3>{title}</h3>
        {collapsible && (
          <button
            type="button"
            aria-controls={id}
            aria-expanded={open}
            onClick={() => set(!open)}
          >
            {open ? collapse : expand}
          </button>
        )}
      </header>
      <div className="neu-panel__body" hidden={collapsible && !open} id={id}>
        {children}
      </div>
    </section>
  );
}
