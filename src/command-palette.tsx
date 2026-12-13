'use client';
import { useState, useRef, useEffect, useId } from 'react';
import { Dialog } from './dialog.js';
import type { MenuItem } from './menu.js';
export function CommandPalette({
  label,
  items,
  shortcut = false,
  closeLabel,
}: {
  label: string;
  shortcut?: boolean;
  items: readonly MenuItem[];
  closeLabel?: string;
}) {
  const [open, set] = useState(false),
    [query, edit] = useState('');
  const search = useRef<HTMLInputElement>(null),
    id = useId(),
    [active, move] = useState(0);
  useEffect(() => {
    if (!shortcut) return;
    function handler(e: KeyboardEvent) {
      if (
        !e.defaultPrevented &&
        !e.isComposing &&
        (e.ctrlKey || e.metaKey) &&
        e.key.toLowerCase() === 'k'
      ) {
        e.preventDefault();
        edit('');
        move(0);
        set(true);
      }
    }
    document.addEventListener('keydown', handler);
    return () => document.removeEventListener('keydown', handler);
  }, [shortcut]);
  const matches = items.filter((i) =>
    i.label.toLowerCase().includes(query.toLowerCase()),
  );
  const enabled = matches.filter((x) => !x.disabled),
    current = enabled[active] ?? enabled[0];
  function select(i?: MenuItem) {
    if (i && !i.disabled) {
      i.onSelect();
      set(false);
    }
  }
  return (
    <>
      <button
        type="button"
        className="neu-button neu-button--brand neu-button--md neu-button--solid"
        onClick={() => {
          edit('');
          move(0);
          set(true);
        }}
      >
        {label}
      </button>
      <Dialog
        title={label}
        initialFocus={search}
        open={open}
        onOpenChange={set}
        closeLabel={closeLabel}
      >
        <div className="neu-stack">
          <input
            className="neu-control"
            ref={search}
            role="combobox"
            aria-expanded="true"
            aria-autocomplete="list"
            aria-controls={id}
            aria-activedescendant={
              current ? id + '-' + matches.indexOf(current) : undefined
            }
            aria-label={label}
            value={query}
            onChange={(e) => {
              edit(e.target.value);
              move(0);
            }}
            onKeyDown={(e) => {
              if (e.nativeEvent.isComposing) return;
              if (e.key === 'Enter') {
                e.preventDefault();
                select(current);
                return;
              }
              if (
                !enabled.length ||
                !['ArrowDown', 'ArrowUp', 'Home', 'End'].includes(e.key)
              )
                return;
              e.preventDefault();
              const n = enabled.length;
              const next =
                e.key === 'Home'
                  ? 0
                  : e.key === 'End'
                    ? n - 1
                    : (active + (e.key === 'ArrowDown' ? 1 : -1) + n) % n;
              move(next);
              document
                .getElementById(id + '-' + matches.indexOf(enabled[next]!))
                ?.scrollIntoView({ block: 'nearest' });
            }}
          />
          <div id={id} role="listbox" aria-label={label} className="neu-stack">
            {matches.map((i, k) => (
              <button
                type="button"
                key={i.id}
                role="option"
                aria-selected={current === i}
                id={id + '-' + k}
                tabIndex={-1}
                style={
                  current === i
                    ? { outline: '2px solid currentColor' }
                    : undefined
                }
                className="neu-action"
                disabled={i.disabled}
                onClick={() => select(i)}
              >
                {i.label}
              </button>
            ))}
          </div>
        </div>
      </Dialog>
    </>
  );
}
