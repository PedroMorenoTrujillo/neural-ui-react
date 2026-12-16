'use client';
import { Icon } from './icons.js';
import { Button } from './button.js';
import { useRef, type DragEvent } from 'react';
import { useValue } from './use-value.js';
import { cx, type State } from './shared.js';
export type OrderListProps = State<readonly string[]> & {
  renderItem?: (item: string) => React.ReactNode;
  label: string;
  up?: string;
  down?: string;
  locked?: readonly string[];
  selection?: readonly string[];
  defaultSelection?: readonly string[];
  onSelectionChange?: (value: readonly string[]) => void;
  filter?: boolean;
  filterValue?: string;
  onFilterChange?: (value: string) => void;
  filterLabel?: string;
  defaultFilterValue?: string;
  filterPlaceholder?: string;
  emptyLabel?: string;
  dragDrop?: boolean;
  disabled?: boolean;
};
export function OrderList({
  renderItem,
  label,
  up = 'Up',
  down = 'Down',
  locked = [],
  selection,
  defaultSelection,
  onSelectionChange,
  filter,
  filterValue,
  defaultFilterValue,
  filterLabel,
  onFilterChange,
  filterPlaceholder = 'Search',
  emptyLabel = 'No results',
  dragDrop = false,
  disabled = false,
  ...state
}: OrderListProps) {
  const [items, set] = useValue<readonly string[]>(state, []);
  const [selected, select] = useValue<readonly string[]>(
    {
      value: selection,
      defaultValue: defaultSelection,
      onValueChange: onSelectionChange,
    },
    [],
  );
  const [query, search] = useValue(
    {
      value: filterValue,
      defaultValue: defaultFilterValue,
      onValueChange: onFilterChange,
    },
    '',
  );
  const drag = useRef<string | null>(null);
  const visible = items.filter(
    (s) =>
      !filter ||
      s.toLocaleLowerCase().includes(query.trim().toLocaleLowerCase()),
  );
  function move(from: string, to: string) {
    if (from === to || disabled || locked.includes(from) || locked.includes(to))
      return;
    const order = visible.filter((s) => !locked.includes(s)),
      i = order.indexOf(from),
      j = order.indexOf(to);
    if (i < 0 || j < 0) return;
    order.splice(i, 1);
    order.splice(j, 0, from);
    let at = 0;
    set(
      items.map((s) =>
        visible.includes(s) && !locked.includes(s) ? order[at++]! : s,
      ),
    );
  }
  function drop(event: DragEvent, to: string) {
    event.preventDefault();
    if (drag.current !== null) move(drag.current, to);
    drag.current = null;
  }
  return (
    <div style={{ width: '100%' }}>
      {filter && (
        <input
          type="search"
          className="neu-order-list__filter"
          aria-label={filterLabel || filterPlaceholder + ' · ' + label}
          placeholder={filterPlaceholder}
          disabled={disabled}
          value={query}
          onChange={(e) => search(e.target.value)}
        />
      )}
      <ol aria-label={label} className="neu-order-list__items">
        {visible.map((s, i) => {
          const fixed = disabled || locked.includes(s),
            pressed = selected.includes(s);
          return (
            <li
              key={s}
              className={cx(
                'neu-order-list__item',
                dragDrop && 'neu-order-list__item--draggable',
              )}
              onDragOver={(e) => {
                if (!fixed && drag.current !== null) e.preventDefault();
              }}
              onDrop={(e) => drop(e, s)}
            >
              {dragDrop && (
                <span
                  aria-hidden="true"
                  className="neu-order-list__drag-handle"
                  draggable={!fixed}
                  onDragStart={(e) => {
                    drag.current = s;
                    e.dataTransfer.setData('text/plain', s);
                  }}
                  onDragEnd={() => {
                    drag.current = null;
                  }}
                >
                  <Icon name="drag-handle" />
                </span>
              )}
              <button
                type="button"
                className="neu-order-list__option"
                disabled={fixed}
                aria-pressed={pressed}
                onClick={() =>
                  select(
                    pressed
                      ? selected.filter((x) => x !== s)
                      : [...selected, s],
                  )
                }
              >
                {renderItem?.(s) ?? s}
              </button>
              {[-1, 1].map((delta) => {
                const neighbor = visible[i + delta];
                return (
                  <Button
                    variant="ghost"
                    size="sm"
                    tone="neutral"
                    className="neu-order-list__item-move"
                    type="button"
                    key={delta}
                    aria-label={(delta < 0 ? up : down) + ' ' + s}
                    disabled={
                      fixed ||
                      neighbor === undefined ||
                      locked.includes(neighbor)
                    }
                    onClick={(e) => {
                      if (neighbor !== undefined) {
                        e.currentTarget.parentElement
                          ?.querySelector<HTMLButtonElement>(
                            '.neu-order-list__option',
                          )
                          ?.focus();
                        move(s, neighbor);
                      }
                    }}
                  >
                    <Icon name={delta < 0 ? 'move-up' : 'move-down'} />
                  </Button>
                );
              })}
            </li>
          );
        })}
        {!visible.length && (
          <li>
            <span role="status">{emptyLabel}</span>
          </li>
        )}
      </ol>
    </div>
  );
}
