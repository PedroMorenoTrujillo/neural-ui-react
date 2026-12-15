'use client';
import { Input } from './input.js';
import { Checkbox } from './checkbox.js';
import { useEffect, useMemo } from 'react';
import { useValue } from './use-value.js';
import { useTableWindow } from './table-window.js';
import {
  useRef,
  useLayoutEffect,
  useId,
  useState,
  type ReactNode,
} from 'react';
export type TreeRow = {
  id: string;
  label: string;
  value: ReactNode;
  children?: readonly TreeRow[];
};
export type TreeTableQuery = {
  query: string;
  filters: string[];
  sort?: { column: number; desc: boolean };
  searchable?: boolean;
  filterable?: boolean;
  sortable?: boolean;
};
export function prepareTreeRows(
  rows: readonly TreeRow[],
  { query, filters, sort, searchable, filterable, sortable }: TreeTableQuery,
) {
  const text = (n: TreeRow, i: number) =>
    i === 0
      ? n.label
      : typeof n.value === 'string' || typeof n.value === 'number'
        ? String(n.value)
        : '';
  const match = (s: string, q: string) =>
    s.toLocaleLowerCase().includes(q.trim().toLocaleLowerCase());
  const filtering =
    (searchable && query.trim()) ||
    (filterable && filters.some((q) => q.trim()));

  if (!filtering && !(sortable && sort)) return rows;
  const collator = new Intl.Collator(undefined, { numeric: true });
  function prepare(list: readonly TreeRow[]): TreeRow[] {
    const result: TreeRow[] = [];
    for (const n of list) {
      const children = n.children && prepare(n.children);
      if (
        filtering &&
        !children?.length &&
        ((searchable && !match(n.label + ' ' + text(n, 1), query)) ||
          (filterable && filters.some((q, i) => !match(text(n, i), q))))
      )
        continue;
      result.push({ ...n, children });
    }
    if (sortable && sort)
      result.sort(
        (a, b) =>
          (sort.desc ? -1 : 1) *
          collator.compare(text(a, sort.column), text(b, sort.column)),
      );
    return result;
  }
  return prepare(rows);
}
export function TreeTable({
  rows,
  dataMode = 'client',
  onQueryChange,
  toolbar,
  searchable,
  searchLabel = 'Search',
  filterable,
  filterLabel = 'Filter',
  sortable,
  selectable: canSelect,
  selectionMode = canSelect ? 'single' : 'none',
  checked,
  defaultChecked,
  onCheckedChange,
  selectionLabel = 'Select',
  selectAllLabel = 'Select all visible rows',
  selected,
  defaultSelected,
  onSelectedChange,
  loading,
  loadingLabel = 'Loading',
  emptyLabel = 'No results',
  error,
  virtualRowHeight,
  caption,
  headers,
  expandedKeys,
  defaultExpandedKeys,
  onExpandedChange,
  density = 'normal',
  borders = 'rows',
  striped,
  stickyHeader,
  responsive = 'contained-scroll',
  indentSize = 18,
}: {
  toolbar?: ReactNode | ((visibleRows: readonly TreeRow[]) => ReactNode);
  searchable?: boolean;
  searchLabel?: string;
  filterable?: boolean;
  filterLabel?: string;
  sortable?: boolean;
  selectable?: boolean;
  selectionMode?: 'none' | 'single' | 'checkbox';
  checked?: readonly string[];
  defaultChecked?: readonly string[];
  onCheckedChange?: (keys: readonly string[]) => void;
  selectionLabel?: string;
  selectAllLabel?: string;
  selected?: string;
  defaultSelected?: string;
  onSelectedChange?: (value: string) => void;
  loading?: boolean;
  loadingLabel?: string;
  emptyLabel?: string;
  error?: string;
  virtualRowHeight?: number;
  expandedKeys?: string[];
  defaultExpandedKeys?: string[];
  onExpandedChange?: (keys: string[]) => void;
  density?: 'normal' | 'compact' | 'relaxed';
  borders?: 'none' | 'rows' | 'cells';
  striped?: boolean;
  stickyHeader?: boolean;
  responsive?: 'contained-scroll' | 'stacked';
  indentSize?: number;
  rows: readonly TreeRow[];
  dataMode?: 'client' | 'server';
  onQueryChange?: (query: TreeTableQuery) => void;
  caption: string;
  headers: [string, string];
}) {
  const [expanded, set] = useValue<string[]>(
    {
      value: expandedKeys,
      defaultValue: defaultExpandedKeys,
      onValueChange: onExpandedChange,
    },
    [],
  );
  const [active, focus] = useState<string>();

  const uid = useId(),
    body = useRef<HTMLTableSectionElement>(null),
    pending = useRef<number | null>(null);
  const selectable = selectionMode !== 'none',
    multi = selectionMode === 'checkbox';
  const [marked, check] = useValue<readonly string[]>(
    {
      value: checked,
      defaultValue: defaultChecked,
      onValueChange: onCheckedChange,
    },
    [],
  );
  const checkedIds = useMemo(() => new Set(marked), [marked]);
  const toggleSelection = (id: string) =>
    multi
      ? check(
          checkedIds.has(id) ? marked.filter((k) => k !== id) : [...marked, id],
        )
      : choose(id);
  const [choice, choose] = useValue<string>(
    {
      value: selected,
      defaultValue: defaultSelected,
      onValueChange: onSelectedChange,
    },
    '',
  );
  const [query, search] = useState(''),
    [filters, filter] = useState(['', '']),
    [sort, order] = useState<{ column: number; desc: boolean }>();
  const filtering =
    (searchable && query.trim()) ||
    (filterable && filters.some((q) => q.trim()));
  const [collapsed, fold] = useState<string[]>([]);
  function toggle(id: string, open: boolean) {
    if (filtering) {
      fold((old) => (open ? [...old, id] : old.filter((key) => key !== id)));
      return;
    }
    set(open ? expanded.filter((x) => x !== id) : [...expanded, id]);
  }
  const request = useMemo(
    () => ({ query, filters, sort, searchable, filterable, sortable }),
    [query, filters, sort, searchable, filterable, sortable],
  );
  const notify = useRef(onQueryChange);
  useLayoutEffect(() => {
    notify.current = onQueryChange;
  });
  useEffect(() => {
    if (dataMode === 'server') notify.current?.(request);
  }, [dataMode, request]);
  const prepared = useMemo(
    () => (dataMode === 'server' ? rows : prepareTreeRows(rows, request)),
    [dataMode, rows, request],
  );
  const visible = useMemo(() => {
    const closed = new Set(collapsed),
      opened = new Set(expanded);
    const visible: {
      n: TreeRow;
      depth: number;
      open: boolean;
      parent: number;
    }[] = [];
    function walk(list: readonly TreeRow[], depth = 0, parent = -1) {
      for (const n of list) {
        const open =
          !!n.children?.length &&
          (filtering ? !closed.has(n.id) : opened.has(n.id));
        const index = visible.push({ n, depth, open, parent }) - 1;
        if (open) walk(n.children!, depth + 1, index);
      }
    }
    if (!loading && !error) walk(prepared);
    return visible;
  }, [expanded, collapsed, loading, error, filtering, prepared]);
  const visibleIds = useMemo(
    () => (multi ? new Set(visible.map(({ n }) => n.id)) : new Set<string>()),
    [multi, visible],
  );
  const selectedCount = multi
    ? marked.filter((id) => visibleIds.has(id)).length
    : 0;
  const win = useTableWindow(
    visible.length,
    responsive === 'stacked' ? undefined : virtualRowHeight,
  );
  const page = visible.slice(win.start, win.end),
    tabstop = page.some((r) => r.n.id === active) ? active : page[0]?.n.id;
  useLayoutEffect(() => {
    if (pending.current === null) return;
    const row = body.current?.querySelector<HTMLTableRowElement>(
      '[data-row-index="' + pending.current + '"]',
    );
    if (row) {
      pending.current = null;
      (row.querySelector('button') ?? row).focus();
    }
  });
  const table = (
    <div className="neu-tree-table2">
      {searchable && (
        <div className="neu-tree-table2__query-bar">
          <Input
            label={searchLabel}
            controlSize="sm"
            type="search"
            className="neu-tree-table2__search"
            value={query}
            onChange={(e) => {
              fold([]);
              search(e.target.value);
            }}
          />
        </div>
      )}
      <div
        {...win.viewport}
        style={
          win.style
            ? {
                maxHeight: `var(--neu-tree-table-viewport-height, ${win.viewport.style?.maxHeight}px)`,
              }
            : undefined
        }
        data-responsive={responsive}
        className={
          'neu-tree-table2__viewport' +
          (win.style ? ' neu-tree-table2__viewport--virtual' : '') +
          (stickyHeader ? ' neu-tree-table2__viewport--sticky-header' : '') +
          (striped ? ' neu-tree-table2__viewport--striped' : '')
        }
        data-density={density}
        data-borders={borders}
      >
        <table
          role="treegrid"
          aria-multiselectable={multi || undefined}
          aria-busy={loading}
          aria-rowcount={Math.max(1, visible.length) + (filterable ? 2 : 1)}
          aria-label={caption}
          className="neu-tree-table2__table"
        >
          <thead>
            <tr>
              {headers.map((h, i) => (
                <th
                  key={i}
                  scope="col"
                  aria-sort={
                    sortable && sort?.column === i
                      ? sort.desc
                        ? 'descending'
                        : 'ascending'
                      : undefined
                  }
                >
                  {multi && i === 0 && (
                    <span className="neu-tree-table2__check-all">
                      <Checkbox
                        label=""
                        aria-label={selectAllLabel}
                        disabled={!visibleIds.size}
                        checked={
                          visibleIds.size > 0 &&
                          selectedCount === visibleIds.size
                        }
                        indeterminate={
                          selectedCount > 0 && selectedCount < visibleIds.size
                        }
                        onChange={(event) =>
                          check(
                            event.target.checked
                              ? [...new Set([...marked, ...visibleIds])]
                              : marked.filter((id) => !visibleIds.has(id)),
                          )
                        }
                      />
                    </span>
                  )}
                  {sortable ? (
                    <button
                      type="button"
                      className="neu-tree-table2__sort"
                      data-sort-column={i}
                      onClick={() =>
                        order({
                          column: i,
                          desc: sort?.column === i && !sort.desc,
                        })
                      }
                    >
                      {h}
                      {sort?.column === i ? (sort.desc ? ' ↓' : ' ↑') : ''}
                    </button>
                  ) : (
                    h
                  )}
                </th>
              ))}
            </tr>
            {filterable && (
              <tr className="neu-tree-table2__filter-row">
                {headers.map((h, i) => (
                  <th key={i} scope="col">
                    <Input
                      label={filterLabel + ' ' + h}
                      controlSize="sm"
                      type="text"
                      className="neu-tree-table2__filter"
                      value={filters[i]}
                      onChange={(e) => {
                        fold([]);
                        filter(
                          filters.map((q, j) => (i === j ? e.target.value : q)),
                        );
                      }}
                    />
                  </th>
                ))}
              </tr>
            )}
          </thead>
          <tbody ref={body}>
            {!visible.length && (
              <tr className="neu-tree-table2__state-row">
                <td colSpan={2}>
                  <span role={error ? 'alert' : 'status'}>
                    {error || (loading ? loadingLabel : emptyLabel)}
                  </span>
                </td>
              </tr>
            )}
            {win.spacer('before', 'neu-tree-table2__virtual-spacer', 2)}
            {page.map(({ n, depth, parent, open }, i) => {
              const index = i + win.start;
              return (
                <tr
                  key={n.id}
                  data-row-index={index}
                  aria-rowindex={index + (filterable ? 3 : 2)}
                  style={win.style}
                  aria-selected={
                    multi
                      ? checkedIds.has(n.id)
                      : selectable
                        ? choice === n.id
                        : undefined
                  }
                  aria-level={depth + 1}
                  aria-expanded={n.children?.length ? open : undefined}
                  onKeyDown={(e) => {
                    const current = e.currentTarget;
                    const rtl = getComputedStyle(current).direction === 'rtl';
                    const expand = rtl ? 'ArrowLeft' : 'ArrowRight',
                      collapse = rtl ? 'ArrowRight' : 'ArrowLeft';

                    // Descendant buttons and radios implement their own Space activation.
                    if (e.key === ' ' && selectable && e.target === current) {
                      e.preventDefault();
                      toggleSelection(n.id);
                      return;
                    }
                    let to = index;
                    if (e.key === 'Home') to = 0;
                    else if (e.key === 'End') to = visible.length - 1;
                    else if (e.key === 'ArrowDown') to++;
                    else if (e.key === 'ArrowUp') to--;
                    else if (e.key === expand) {
                      if (open) to++;
                      else if (n.children?.length) toggle(n.id, open);
                    } else if (e.key === collapse) {
                      if (open) toggle(n.id, open);
                      else to = parent;
                    } else return;
                    e.preventDefault();
                    if (to >= 0 && to < visible.length && to !== index) {
                      pending.current = to;
                      win.jump(to);
                      focus(visible[to]!.n.id);
                    }
                  }}
                  onFocus={() => focus(n.id)}
                  tabIndex={n.children?.length ? -1 : tabstop === n.id ? 0 : -1}
                >
                  <th scope="row" data-column-header={headers[0]}>
                    <div
                      className="neu-tree-table2__tree-cell"
                      style={{ paddingInlineStart: depth * indentSize }}
                    >
                      {n.children?.length ? (
                        <button
                          type="button"
                          tabIndex={tabstop === n.id ? 0 : -1}
                          className="neu-tree-table2__expander"
                          aria-label={n.label}
                          aria-expanded={open}
                          onClick={() => toggle(n.id, open)}
                        >
                          <svg
                            width="16"
                            height="16"
                            aria-hidden="true"
                            viewBox="0 0 24 24"
                            fill="none"
                            stroke="currentColor"
                            strokeWidth="2"
                            strokeLinecap="round"
                            strokeLinejoin="round"
                          >
                            <path d={open ? 'm6 9 6 6 6-6' : 'm9 6 6 6-6 6'} />
                          </svg>
                        </button>
                      ) : null}
                      {multi && (
                        <Checkbox
                          label=""
                          aria-label={selectionLabel + ' ' + n.label}
                          tabIndex={
                            n.children?.length && tabstop === n.id ? 0 : -1
                          }
                          checked={checkedIds.has(n.id)}
                          onChange={() => toggleSelection(n.id)}
                        />
                      )}
                      {selectable && !multi && (
                        <label
                          className={
                            'neu-tree-table2__selection-indicator neu-radio' +
                            (choice === n.id ? ' neu-radio--checked' : '')
                          }
                        >
                          <input
                            name={uid}
                            type="radio"
                            className="neu-radio__input"
                            tabIndex={
                              n.children?.length && tabstop === n.id ? 0 : -1
                            }
                            aria-label={selectionLabel + ' ' + n.label}
                            checked={choice === n.id}
                            onChange={() => choose(n.id)}
                          />
                          <span className="neu-radio__circle">
                            <span className="neu-radio__dot" />
                          </span>
                        </label>
                      )}
                      <span className="neu-tree-table2__node-content">
                        {n.label}
                      </span>
                    </div>
                  </th>
                  <td data-column-header={headers[1]}>{n.value}</td>
                </tr>
              );
            })}
            {win.spacer('after', 'neu-tree-table2__virtual-spacer', 2)}
          </tbody>
        </table>
      </div>
    </div>
  );
  return (
    <>
      {toolbar && (
        <div className="neu-tree-table2__toolbar">
          {typeof toolbar === 'function'
            ? toolbar(visible.map(({ n }) => n))
            : toolbar}
        </div>
      )}
      {table}
    </>
  );
}
