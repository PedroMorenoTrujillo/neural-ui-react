'use client';
import { useTableWindow } from './table-window.js';
import { Checkbox } from './checkbox.js';
import { Fragment, useId, useMemo, useState } from 'react';
import type { ReactNode } from 'react';
export type TableColumn<Row> = {
  id: string;
  header: ReactNode;
  rowHeader?: boolean;
  cell: (row: Row) => ReactNode;
  filterInput?: ReactNode;
  editor?: (row: Row) => ReactNode;
  compare?: (left: Row, right: Row) => number;
};
export type TableSort = {
  column: string;
  direction: 'ascending' | 'descending';
};
export type TableKey = string | number;
export type TableSelection<Row> = {
  selected?: readonly TableKey[];
  defaultSelected?: readonly TableKey[];
  onChange?: (keys: readonly TableKey[]) => void;
  label: (row: Row) => string;
  selectPageLabel: string;
  isDisabled?: (row: Row) => boolean;
};
export type TableExpansion<Row> = {
  expanded?: readonly TableKey[];
  defaultExpanded?: readonly TableKey[];
  onChange?: (keys: readonly TableKey[]) => void;
  label: (row: Row) => string;
  render: (row: Row) => ReactNode;
};
export type TableProps<Row> = {
  toolbar?: ReactNode;
  searchControl?: ReactNode;
  filterBuilder?: ReactNode;
  hiddenColumns?: readonly string[];
  onShowColumn?: (column: string) => void;
  rowActions?: { header: ReactNode; render: (row: Row) => ReactNode };
  groupBy?: (row: Row) => string;
  groupFooter?: (key: string, rows: readonly Row[]) => ReactNode;
  virtualRowHeight?: number;
  secondarySort?: readonly TableSort[];
  selection?: TableSelection<Row>;
  expansion?: TableExpansion<Row>;
  filter?: (row: Row) => boolean;
  page?: number;
  defaultPage?: number;
  onPageChange?: (page: number) => void;
  totalRows?: number;

  rows: readonly Row[];
  columns: readonly TableColumn<Row>[];
  getRowId: (row: Row) => string | number;
  caption: string;
  density?: 'normal' | 'compact' | 'relaxed';
  borders?: 'rows' | 'cells' | 'none';
  striped?: boolean;
  stickyHeader?: boolean;
  responsive?: 'contained-scroll' | 'stacked';
  showCaption?: boolean;
  pageSize?: number;
  sort?: TableSort | null;
  defaultSort?: TableSort | null;
  onSortChange?: (sort: TableSort) => void;
  loading?: boolean;
  labels?: {
    hidden?: string;
    show?: (column: string) => string;
    details?: string;
    empty?: string;
    loading?: string;
    previous?: string;
    next?: string;
    pagination?: string;
    range?: (start: number, end: number, total: number) => string;
  };
};
export function Table<Row>({
  rows,
  columns: allColumns,
  toolbar,
  searchControl,
  filterBuilder,
  hiddenColumns,
  onShowColumn,
  rowActions,
  groupBy,
  groupFooter,
  virtualRowHeight,
  secondarySort,
  getRowId,
  caption,
  density = 'normal',
  borders = 'rows',
  responsive = 'contained-scroll',
  striped = false,
  stickyHeader,
  showCaption = true,
  pageSize = 10,
  selection,
  expansion,
  filter,
  page,
  defaultPage = 0,
  onPageChange,
  totalRows,
  sort,
  defaultSort = null,
  onSortChange,
  loading = false,
  labels,
}: TableProps<Row>) {
  const columns = allColumns.filter((c) => !hiddenColumns?.includes(c.id)),
    hidden = allColumns.filter((c) => hiddenColumns?.includes(c.id));
  const windowed =
    !!virtualRowHeight &&
    virtualRowHeight > 0 &&
    Number.isFinite(virtualRowHeight) &&
    !groupBy &&
    !expansion &&
    responsive !== 'stacked' &&
    totalRows === undefined;
  const [sortLocal, setSortLocal] = useState<TableSort | null>(defaultSort);
  const [localPage, changePage] = useState(defaultPage);
  const [picked, pick] = useState<readonly TableKey[]>(
    selection?.defaultSelected ?? [],
  );
  const [opened, open] = useState<readonly TableKey[]>(
    expansion?.defaultExpanded ?? [],
  );
  const selected = new Set(selection?.selected ?? picked),
    expanded = new Set(expansion?.expanded ?? opened);
  const uid = useId(),
    server = totalRows !== undefined;
  const span = Math.max(
    1,
    columns.length +
      Number(!!selection) +
      Number(!!expansion) +
      Number(!!rowActions),
  );
  function setPage(index: number) {
    if (page === undefined) changePage(index);
    onPageChange?.(index);
  }
  function choose(keys: TableKey[], checked: boolean) {
    const next = new Set(selected);
    keys.forEach((id) => (checked ? next.add(id) : next.delete(id)));
    const values = Array.from(next);
    if (!selection?.selected) pick(values);
    selection?.onChange?.(values);
  }
  function toggle(key: TableKey) {
    const next = new Set(expanded);
    if (next.has(key)) next.delete(key);
    else next.add(key);
    const values = Array.from(next);
    if (!expansion?.expanded) open(values);
    expansion?.onChange?.(values);
  }

  const current = sort === undefined ? sortLocal : sort;
  const compare = columns.find((c) => c.id === current?.column)?.compare;
  const ordered = useMemo(() => {
    if (server) return rows;
    const visible = filter ? rows.filter(filter) : rows;
    if (!compare || !current) return visible;
    const sign = current.direction === 'ascending' ? 1 : -1;
    return [...visible].sort((a, b) => {
      const primary = sign * compare(a, b);
      if (primary || !secondarySort) return primary;
      for (const key of secondarySort) {
        const fn = allColumns.find((c) => c.id === key.column)?.compare;
        if (!fn) continue;
        const result = fn(a, b);
        if (result) return key.direction === 'ascending' ? result : -result;
      }
      return 0;
    });
  }, [rows, compare, current, server, filter, secondarySort, allColumns]);
  const limit = windowed
    ? Math.max(1, ordered.length)
    : Number.isFinite(pageSize)
      ? Math.max(1, Math.trunc(pageSize))
      : 10;
  const count = server ? Math.max(0, totalRows) : ordered.length;
  const totalPages = Math.max(1, Math.ceil(count / limit));
  const active = Math.max(
      0,
      Math.min(Math.trunc(page ?? localPage), totalPages - 1),
    ),
    first = active * limit;
  const pageRows = server ? ordered : ordered.slice(first, first + limit);
  const groups = new Map<string, Row[]>();
  if (groupBy)
    for (const row of pageRows) {
      const key = groupBy(row);
      let list = groups.get(key);
      if (!list) groups.set(key, (list = []));
      list.push(row);
    }
  const visible = groupBy ? [...groups.values()].flat() : pageRows;
  const win = useTableWindow(
    visible.length,
    windowed ? virtualRowHeight : undefined,
  );
  const filters = columns.some((c) => c.filterInput != null);

  const selectable = visible
    .filter((r) => !selection?.isDisabled?.(r))
    .map(getRowId);
  const all = selectable.length > 0 && selectable.every((k) => selected.has(k));
  const mixed = !all && selectable.some((k) => selected.has(k));
  function changeSort(column: string) {
    const value: TableSort = {
      column,
      direction:
        current?.column === column && current.direction === 'ascending'
          ? 'descending'
          : 'ascending',
    };
    if (sort === undefined) setSortLocal(value);
    onSortChange?.(value);
    setPage(0);
  }
  return (
    <div className="neu-react-table neu-table2">
      {(toolbar != null || searchControl != null) && (
        <div className="neu-table2__query-toolbar">
          {searchControl}
          {toolbar != null && (
            <div className="neu-table2__toolbar">{toolbar}</div>
          )}
        </div>
      )}
      {filterBuilder != null && (
        <div className="neu-table2__builder-host">{filterBuilder}</div>
      )}
      {hidden.length > 0 && onShowColumn && (
        <div
          className="neu-table2__hidden-columns"
          role="group"
          aria-label={labels?.hidden ?? 'Hidden columns'}
        >
          {hidden.map((c) => (
            <button type="button" key={c.id} onClick={() => onShowColumn(c.id)}>
              {(labels?.show ?? ((name) => 'Show ' + name))(
                typeof c.header === 'string' ? c.header : c.id,
              )}
            </button>
          ))}
        </div>
      )}
      <div
        className={
          'neu-table2__viewport' +
          (stickyHeader ? ' neu-table2__viewport--sticky-header' : '') +
          (striped ? ' neu-table2__viewport--striped' : '')
        }
        {...win.viewport}
        data-responsive={responsive}
        data-density={density}
        data-borders={borders}
        role="region"
        aria-label={caption}
        tabIndex={0}
      >
        <table
          aria-rowcount={
            windowed ? visible.length + (filters ? 2 : 1) : undefined
          }
          className="neu-table2__table"
          aria-busy={loading || undefined}
        >
          <caption
            className={showCaption ? undefined : 'neu-table2__visually-hidden'}
          >
            {caption}
          </caption>
          <thead>
            <tr>
              {selection && (
                <th scope="col" className="neu-table2__selection-column">
                  <Checkbox
                    label=""
                    indeterminate={mixed}
                    aria-label={selection.selectPageLabel}
                    disabled={loading || !selectable.length}
                    checked={all}
                    onChange={(e) => choose(selectable, e.target.checked)}
                  />
                </th>
              )}
              {expansion && (
                <th scope="col" className="neu-table2__expansion-column">
                  <span className="neu-table2__visually-hidden">
                    {labels?.details ?? 'Details'}
                  </span>
                </th>
              )}
              {columns.map((column) => (
                <th
                  key={column.id}
                  scope="col"
                  aria-sort={
                    current?.column === column.id
                      ? current.direction
                      : undefined
                  }
                >
                  <div className="neu-table2__header-content">
                    {column.compare ? (
                      <button
                        className="neu-table2__sort-button"
                        type="button"
                        onClick={() => changeSort(column.id)}
                      >
                        <span className="neu-table2__header-label">
                          {column.header}
                        </span>
                        <svg
                          className="neu-table2__sort-icon"
                          data-direction={
                            current?.column === column.id
                              ? current.direction
                              : 'none'
                          }
                          viewBox="0 0 24 24"
                          fill="none"
                          stroke="currentColor"
                          strokeWidth="1.8"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          aria-hidden="true"
                        >
                          <path
                            d={
                              current?.column !== column.id
                                ? 'M8 19V5m-4 4 4-4 4 4m4-4v14m-4-4 4 4 4-4'
                                : current.direction === 'ascending'
                                  ? 'M12 19V5m-5 5 5-5 5 5'
                                  : 'M12 5v14m-5-5 5 5 5-5'
                            }
                          />
                        </svg>
                        {current &&
                          !!secondarySort?.length &&
                          (current.column === column.id ||
                            secondarySort.some(
                              (v) => v.column === column.id,
                            )) && (
                            <span className="neu-table2__sort-priority">
                              {current.column === column.id
                                ? 1
                                : secondarySort.findIndex(
                                    (v) => v.column === column.id,
                                  ) + 2}
                            </span>
                          )}
                      </button>
                    ) : (
                      <span className="neu-table2__header-label">
                        {column.header}
                      </span>
                    )}
                  </div>
                </th>
              ))}
              {rowActions && (
                <th className="neu-table2__edit-column" scope="col">
                  {rowActions.header}
                </th>
              )}
            </tr>
            {filters && (
              <tr className="neu-table2__filter-row">
                {selection && (
                  <th
                    className="neu-table2__selection-column"
                    aria-hidden="true"
                  />
                )}
                {expansion && (
                  <th
                    className="neu-table2__expansion-column"
                    aria-hidden="true"
                  />
                )}
                {columns.map((c) => (
                  <th key={c.id} scope="col">
                    {c.filterInput != null && (
                      <div className="neu-table2__row-filter">
                        {c.filterInput}
                      </div>
                    )}
                  </th>
                ))}
                {rowActions && (
                  <th className="neu-table2__edit-column" aria-hidden="true" />
                )}
              </tr>
            )}
          </thead>
          <tbody>
            {!loading &&
              win.spacer('before', 'neu-table2__virtual-spacer', span)}
            {loading || !ordered.length ? (
              <tr className="neu-table2__state-row">
                <td colSpan={span}>
                  <span className="neu-table2__state" role="status">
                    {loading
                      ? (labels?.loading ?? 'Loading…')
                      : (labels?.empty ?? 'No results')}
                  </span>
                </td>
              </tr>
            ) : (
              visible.slice(win.start, win.end).map((row, offset) => {
                const index = win.start + offset,
                  group = groupBy?.(row),
                  firstInGroup =
                    groupBy &&
                    (index === 0 || groupBy(visible[index - 1]!) !== group),
                  lastInGroup =
                    groupBy &&
                    (index === visible.length - 1 ||
                      groupBy(visible[index + 1]!) !== group);
                const key = getRowId(row),
                  details = uid + '-' + index;
                return (
                  <Fragment key={key}>
                    {firstInGroup && (
                      <tr
                        className="neu-table2__group-row"
                        data-group-id={group}
                      >
                        <th colSpan={span} scope="rowgroup">
                          {group}
                        </th>
                      </tr>
                    )}
                    <tr
                      style={win.style}
                      aria-rowindex={
                        windowed ? index + (filters ? 3 : 2) : undefined
                      }
                    >
                      {selection && (
                        <td className="neu-table2__selection-column">
                          <Checkbox
                            label=""
                            aria-label={selection.label(row)}
                            disabled={selection.isDisabled?.(row)}
                            checked={selected.has(key)}
                            onChange={(e) => choose([key], e.target.checked)}
                          />
                        </td>
                      )}
                      {expansion && (
                        <td className="neu-table2__expansion-column">
                          <button
                            className="neu-action"
                            type="button"
                            aria-label={expansion.label(row)}
                            aria-expanded={expanded.has(key)}
                            aria-controls={
                              expanded.has(key) ? details : undefined
                            }
                            onClick={() => toggle(key)}
                          >
                            {expanded.has(key) ? '−' : '+'}
                          </button>
                        </td>
                      )}
                      {columns.map((c) => {
                        const Cell = c.rowHeader ? 'th' : 'td';
                        return (
                          <Cell
                            scope={c.rowHeader ? 'row' : undefined}
                            key={c.id}
                            data-column-header={
                              typeof c.header === 'string'
                                ? c.header
                                : undefined
                            }
                          >
                            {c.editor ? (
                              <span
                                className="neu-table2__editor"
                                data-neu-selection-stop=""
                              >
                                {c.editor(row)}
                              </span>
                            ) : (
                              c.cell(row)
                            )}
                          </Cell>
                        );
                      })}
                      {rowActions && (
                        <td className="neu-table2__edit-column">
                          {rowActions.render(row)}
                        </td>
                      )}
                    </tr>
                    {expansion && expanded.has(key) && (
                      <tr className="neu-table2__detail-row" id={details}>
                        <td colSpan={span}>{expansion.render(row)}</td>
                      </tr>
                    )}
                    {lastInGroup && groupFooter && group !== undefined && (
                      <tr
                        className="neu-table2__group-footer"
                        data-group-id={group}
                      >
                        <td colSpan={span}>
                          {groupFooter(group, groups.get(group)!)}
                        </td>
                      </tr>
                    )}
                  </Fragment>
                );
              })
            )}
            {!loading &&
              win.spacer('after', 'neu-table2__virtual-spacer', span)}
          </tbody>
        </table>
      </div>
      {!loading && totalPages > 1 && (
        <nav
          className="neu-table2__pagination"
          aria-label={labels?.pagination ?? 'Pagination'}
        >
          <button
            type="button"
            disabled={active === 0}
            onClick={() => setPage(active - 1)}
          >
            {labels?.previous ?? 'Previous'}
          </button>
          <span aria-live="polite">
            {labels?.range?.(
              first + 1,
              Math.min(first + visible.length, count),
              count,
            ) ??
              [first + 1, Math.min(first + visible.length, count)].join('–') +
                ' / ' +
                count}
          </span>
          <button
            type="button"
            disabled={active + 1 === totalPages}
            onClick={() => setPage(active + 1)}
          >
            {labels?.next ?? 'Next'}
          </button>
        </nav>
      )}
    </div>
  );
}
