'use client';
import { useListDrag } from './list-touch-drag.js';
import { Icon } from './icons.js';
import { Button } from './button.js';
import { useLayoutEffect, useRef } from 'react';
import { useValue } from './use-value.js';
import { cx, type State } from './shared.js';
export type OrderListProps = State<readonly string[]> & {
  renderItem?: (item: string) => React.ReactNode;
  label: string;
  up?: string;
  down?: string;
  /** Items that cannot be selected. They still participate in ordering. */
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
  const list = useRef<HTMLOListElement>(null);
  const moveFocus = useRef<HTMLButtonElement | null>(null);
  useLayoutEffect(() => {
    const button = moveFocus.current;
    moveFocus.current = null;
    if (!button?.isConnected) return;
    const doc = button.ownerDocument;
    if (doc.activeElement !== doc.body && doc.activeElement !== button) return;
    const next = button.disabled
      ? button.parentElement?.querySelector<HTMLButtonElement>('.neu-order-list__item-move:enabled')
      : button;
    next?.focus();
  });
  const visible = items.filter(
    (s) =>
      !filter ||
      s.toLocaleLowerCase().includes(query.trim().toLocaleLowerCase()),
  );
  function move(from: string, to: string) {
    if (from === to || disabled) return;
    const order = visible.slice(),
      i = order.indexOf(from),
      j = order.indexOf(to);
    if (i < 0 || j < 0) return;
    order.splice(i, 1);
    order.splice(j, 0, from);
    let at = 0;
    set(items.map((s) => (visible.includes(s) ? order[at++]! : s)));
  }
  const drag = useListDrag<string>(dragDrop && !disabled, (from, hit) => {
    const row = hit.closest('.neu-order-list__item');
    if (!list.current || !row || row.parentElement !== list.current) return;
    const i = Array.from(list.current.children).indexOf(row);
    const to = visible[i];
    if (to === undefined || from === to) return;
    return {
      element: row,
      edge: visible.indexOf(from) < i ? 'after' : 'before',
      commit: () => move(from, to),
    };
  });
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
      <ol
        ref={list}
        {...drag.target}
        aria-label={label}
        className="neu-order-list__items"
      >
        {visible.map((s, i) => {
          const selectionDisabled = disabled || locked.includes(s),
            dragSource = drag.source(s, s, disabled),
            pressed = selected.includes(s);
          return (
            <li
              key={s}
              className={cx(
                'neu-order-list__item',
                dragDrop && 'neu-order-list__item--draggable',
              )}
            >
              {dragDrop && (
                <span
                  aria-hidden="true"
                  className="neu-order-list__drag-handle"
                  {...dragSource}
                >
                  <Icon name="drag-handle" />
                </span>
              )}
              <button
                type="button"
                className="neu-order-list__option"
                {...dragSource}
                disabled={selectionDisabled}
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
                    disabled={disabled || neighbor === undefined}
                    onClick={(e) => {
                      if (neighbor !== undefined) {
                        if (selectionDisabled) {
                          moveFocus.current = e.currentTarget;
                        } else {
                          e.currentTarget.parentElement
                            ?.querySelector<HTMLButtonElement>('.neu-order-list__option')
                            ?.focus();
                        }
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
