'use client';
import { useId, useState, type ReactNode } from 'react';
import { type State } from './shared.js';
export function Accordion({
  items,
  multiple,
  bordered = true,
  ...state
}: State<readonly string[]> & {
  items: readonly {
    id: string;
    title: ReactNode;
    content: ReactNode;
    disabled?: boolean;
  }[];
  multiple?: boolean;
  bordered?: boolean;
}) {
  const base = useId();
  const [local, setLocal] = useState<readonly string[]>(
    state.defaultValue ?? [],
  );
  const selected = state.value ?? local;
  const active =
    !multiple && selected.length > 1 ? selected.slice(0, 1) : selected;
  // Switching to single mode also discards extra uncontrolled panels on return.
  if (state.value === undefined && active !== local) setLocal(active);
  function set(next: readonly string[]) {
    if (state.value === undefined) setLocal(next);
    state.onValueChange?.(next);
  }
  return (
    <div
      className={'neu-accordion' + (bordered ? ' neu-accordion--bordered' : '')}
    >
      {items.map(({ id, title, content, disabled }) => {
        const open = active.includes(id);
        return (
          <div
            key={id}
            className={
              'neu-accordion__item' +
              (disabled ? ' neu-accordion__item--disabled' : '') +
              (open ? ' neu-accordion__item--expanded' : '')
            }
          >
            <button
              id={base + 'trigger' + id}
              type="button"
              className="neu-accordion__header"
              disabled={disabled}
              aria-expanded={open}
              aria-controls={base + id}
              onKeyDown={(e) => {
                if (!['ArrowDown', 'ArrowUp', 'Home', 'End'].includes(e.key))
                  return;
                e.preventDefault();
                const headers = Array.from(
                  e.currentTarget.parentElement!.parentElement!.querySelectorAll<HTMLButtonElement>(
                    ':scope > .neu-accordion__item > .neu-accordion__header:enabled',
                  ),
                );
                const n = headers.length;
                const next =
                  e.key === 'Home'
                    ? 0
                    : e.key === 'End'
                      ? n - 1
                      : (headers.indexOf(e.currentTarget) +
                          n +
                          (e.key === 'ArrowDown' ? 1 : -1)) %
                        n;
                headers[next]?.focus();
              }}
              onClick={() =>
                set(
                  open
                    ? active.filter((x) => x !== id)
                    : multiple
                      ? [...active, id]
                      : [id],
                )
              }
            >
              <span className="neu-accordion__title">{title}</span>
              <span className="neu-accordion__chevron">
                <svg
                  aria-hidden="true"
                  width="16"
                  height="16"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2.5"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <polyline points="6 9 12 15 18 9" />
                </svg>
              </span>
            </button>
            <div
              role="region"
              aria-labelledby={base + 'trigger' + id}
              id={base + id}
              inert={!open}
              className="neu-accordion__panel"
            >
              <div className="neu-accordion__body">
                {typeof content === 'string' ? (
                  <div className="neu-accordion__html">{content}</div>
                ) : (
                  content
                )}
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
}
