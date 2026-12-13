'use client';
import { useId, type ReactNode } from 'react';
import { useValue } from './use-value.js';
import { type State } from './shared.js';
import { Icon } from './icons.js';
export function Accordion({
  items,
  multiple,
  ...state
}: State<readonly string[]> & {
  items: readonly {
    id: string;
    title: string;
    content: ReactNode;
    disabled?: boolean;
  }[];
  multiple?: boolean;
}) {
  const base = useId(),
    [active, set] = useValue<readonly string[]>(state, []);
  return (
    <div className="neu-accordion neu-accordion--bordered">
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
                <Icon name="down" />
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
