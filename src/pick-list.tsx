'use client';
import { useListTouchDrag } from './list-touch-drag.js';
import { Icon } from './icons.js';
import { Button } from './button.js';
import { useRef, useState, useEffect } from 'react';
import { pickListDropIndex } from './pick-list-position.js';
import { useValue } from './use-value.js';
import { cx, type State } from './shared.js';
export type PickListProps = State<readonly string[]> & {
  options: readonly string[];
  renderItem?: (item: string) => React.ReactNode;
  labels: [string, string];
  locked?: readonly string[];
  filter?: boolean;
  filterLabels?: [string?, string?];
  defaultFilterValues?: [string, string];
  filterPlaceholder?: string;
  emptyLabel?: string;
  moveAllScope?: 'visible' | 'all';
  dragDrop?: boolean;
  disabled?: boolean;
  up?: string;
  down?: string;
  transferLabels?: [string, string, string, string];
  onItemsChange?: (lists: {
    source: readonly string[];
    target: readonly string[];
  }) => void;
};
type Side = 0 | 1;
export function PickList({
  renderItem,
  options,
  labels,
  locked = [],
  filter = false,
  filterLabels,
  defaultFilterValues,
  filterPlaceholder = 'Search',
  emptyLabel = 'No results',
  moveAllScope = 'visible',
  dragDrop = false,
  disabled = false,
  up = 'Up',
  down = 'Down',
  transferLabels = ['Add selected', 'Remove selected', 'Add all', 'Remove all'],
  onItemsChange,
  ...state
}: PickListProps) {
  const [items, set] = useValue<readonly string[]>(state, []);
  const [sourceOrder, order] = useState<readonly string[]>([]);
  const [marked, mark] = useState<readonly string[]>([]);
  const [queries, search] = useState<string[]>(defaultFilterValues ?? ['', '']);
  const drag = useRef<{ side: Side; item: string } | null>(null);
  const focus = useRef<{ side: Side; item: string } | null>(null);
  const root = useRef<HTMLDivElement>(null);
  const target = items.filter((s) => options.includes(s));
  const source = Array.from(new Set([...sourceOrder, ...options])).filter(
    (s) => options.includes(s) && !target.includes(s),
  );
  const lists = [source, target] as const;
  function visible(side: Side) {
    return lists[side].filter(
      (s) =>
        !filter ||
        s
          .toLocaleLowerCase()
          .includes(queries[side]!.trim().toLocaleLowerCase()),
    );
  }
  function update(a: readonly string[], b: readonly string[]) {
    order(a);
    if (b !== target) set(b);
    onItemsChange?.({ source: a, target: b });
  }
  useEffect(() => {
    const pending = focus.current;
    if (!pending) return;
    focus.current = null;
    const column = root.current?.querySelectorAll<HTMLElement>(
      '.neu-pick-list__column',
    )[pending.side];
    // Keep the search and ordering controls visible when the columns stack.
    if (column && column.offsetHeight < window.innerHeight)
      column.scrollIntoView({ block: 'nearest', inline: 'nearest' });
    const button = Array.from(
      column?.querySelectorAll<HTMLButtonElement>('.neu-pick-list__option') ??
        [],
    ).find((el) => el.value === pending.item);
    (
      button ??
      column?.querySelector<HTMLInputElement>('input') ??
      column
    )?.focus();
  });
  function move(side: Side, from: string, to: string) {
    const shown = visible(side);
    if (
      disabled ||
      from === to ||
      locked.includes(from) ||
      locked.includes(to) ||
      !shown.includes(from) ||
      !shown.includes(to)
    )
      return;
    const ordered = shown.filter((s) => !locked.includes(s));
    const dest = ordered.indexOf(to);
    ordered.splice(ordered.indexOf(from), 1);
    ordered.splice(dest, 0, from);
    let i = 0;
    const next = lists[side].map((s) =>
      shown.includes(s) && !locked.includes(s) ? ordered[i++]! : s,
    );
    focus.current = { side, item: from };
    if (side === 0) update(next, target);
    else update(source, next);
  }
  function transfer(side: Side, selected: readonly string[], at?: number) {
    const moved = lists[side].filter(
      (s) => selected.includes(s) && !locked.includes(s),
    );
    if (disabled || !moved.length) return;
    const rest = lists[side].filter((s) => !moved.includes(s));
    const destination = side === 0 ? 1 : 0;
    const next = lists[destination].slice();
    next.splice(at ?? next.length, 0, ...moved);
    focus.current = { side: destination, item: moved[0]! };
    mark(marked.filter((s) => !moved.includes(s)));
    if (side === 0) update(rest, next);
    else update(next, rest);
  }
  const startTouch = useListTouchDrag<{ side: Side; item: string }>(
    dragDrop && !disabled,
    (from, hit, y) => {
      const column = hit.closest('.neu-pick-list__column');
      if (
        !root.current ||
        !column ||
        column.parentElement !== root.current ||
        locked.includes(from.item) ||
        !visible(from.side).includes(from.item)
      )
        return;
      const side: Side = column === root.current.firstElementChild ? 0 : 1;
      const shown = visible(side);
      const rows = column.querySelectorAll(
        ':scope > .neu-pick-list__list > .neu-pick-list__item',
      );
      if (side === from.side) {
        const row = hit.closest('.neu-pick-list__item');
        if (!row) return;
        const i = Array.from(rows).indexOf(row);
        const to = shown[i];
        if (to === undefined || from.item === to || locked.includes(to)) return;
        return {
          element: row,
          edge: shown.indexOf(from.item) < i ? 'after' : 'before',
          commit: () => move(side, from.item, to),
        };
      }
      const at = pickListDropIndex(lists[side], shown, rows, y);
      const anchor = lists[side][at];
      const i = anchor === undefined ? -1 : shown.indexOf(anchor);
      return {
        element: rows[i] ?? rows[rows.length - 1] ?? column,
        edge: !rows.length ? 'empty' : i < 0 ? 'after' : 'before',
        commit: () => transfer(from.side, [from.item], at),
      };
    },
  );
  function column(side: Side) {
    const shown = visible(side);
    return (
      <div
        className="neu-pick-list__column"
        role="group"
        aria-label={labels[side]}
        tabIndex={-1}
        onDragOver={(e) => {
          if (
            dragDrop &&
            !disabled &&
            drag.current &&
            drag.current.side !== side
          )
            e.preventDefault();
        }}
        onDrop={(e) => {
          const from = drag.current;
          if (!dragDrop || disabled || !from || from.side === side) return;
          e.preventDefault();
          drag.current = null;
          const rows = e.currentTarget.querySelectorAll(
            ':scope > .neu-pick-list__list > .neu-pick-list__item',
          );
          const at = pickListDropIndex(lists[side], shown, rows, e.clientY);
          transfer(from.side, [from.item], at);
        }}
      >
        <h3>{labels[side]}</h3>
        {filter && (
          <input
            type="search"
            disabled={disabled}
            className="neu-pick-list__filter"
            placeholder={filterPlaceholder}
            aria-label={
              filterLabels?.[side] || filterPlaceholder + ' · ' + labels[side]
            }
            value={queries[side]}
            onChange={(e) =>
              search(queries.map((q, i) => (side === i ? e.target.value : q)))
            }
          />
        )}
        <div className="neu-pick-list__list">
          {!shown.length && (
            <span className="neu-pick-list__empty" role="status">
              {emptyLabel}
            </span>
          )}
          {shown.map((s, i) => {
            const fixed = disabled || locked.includes(s),
              selected = marked.includes(s);
            return (
              <div
                className={cx(
                  'neu-pick-list__item',
                  dragDrop && 'neu-pick-list__item--draggable',
                )}
                key={s}
                onDragOver={(e) => {
                  if (drag.current?.side === side && !fixed) e.preventDefault();
                }}
                onDrop={(e) => {
                  if (drag.current?.side === side) {
                    e.preventDefault();
                    move(side, drag.current.item, s);
                    drag.current = null;
                  }
                }}
              >
                {dragDrop && (
                  <span
                    aria-hidden="true"
                    className="neu-pick-list__drag-handle"
                    draggable={!fixed}
                    onPointerDown={
                      fixed
                        ? undefined
                        : (e) => startTouch(e, { side, item: s })
                    }
                    onDragStart={(e) => {
                      drag.current = { side, item: s };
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
                  aria-pressed={selected}
                  onPointerDown={
                    dragDrop && !fixed
                      ? (e) => startTouch(e, { side, item: s })
                      : undefined
                  }
                  disabled={fixed}
                  className={cx(
                    'neu-pick-list__option',
                    selected && 'is-selected',
                  )}
                  value={s}
                  onClick={() =>
                    mark(
                      selected ? marked.filter((x) => x !== s) : [...marked, s],
                    )
                  }
                >
                  {renderItem?.(s) ?? s}
                </button>
                {[-1, 1].map((delta) => {
                  const other = shown[i + delta];
                  return (
                    <Button
                      variant="ghost"
                      size="sm"
                      tone="neutral"
                      className="neu-pick-list__item-move"
                      type="button"
                      key={delta}
                      disabled={
                        fixed || other === undefined || locked.includes(other)
                      }
                      aria-label={(delta < 0 ? up : down) + ' ' + s}
                      onClick={() => {
                        if (other !== undefined) move(side, s, other);
                      }}
                    >
                      <Icon name={delta < 0 ? 'move-up' : 'move-down'} />
                    </Button>
                  );
                })}
              </div>
            );
          })}
        </div>
      </div>
    );
  }
  return (
    <div ref={root} className="neu-pick-list__layout">
      {column(0)}
      <div className="neu-pick-list__actions">
        {transferLabels.map((label, i) => {
          const side = (i % 2) as Side,
            all = i >= 2;
          const candidates = (
            all && moveAllScope === 'all' ? lists[side] : visible(side)
          ).filter((s) => !locked.includes(s) && (all || marked.includes(s)));
          return (
            <button
              type="button"
              aria-label={label}
              key={i}
              disabled={disabled || !candidates.length}
              onClick={() => transfer(side, candidates)}
            >
              <span style={{ display: 'inline-flex' }}>
                <Icon name={side ? 'move-left' : 'move-right'} />
                {all && <Icon name={side ? 'move-left' : 'move-right'} />}
              </span>
            </button>
          );
        })}
      </div>
      {column(1)}
    </div>
  );
}
