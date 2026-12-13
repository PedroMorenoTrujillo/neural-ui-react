'use client';
import { Checkbox } from './checkbox.js';
import { Fragment, useId, useMemo, useState } from 'react';
import type { ReactNode } from 'react';
export type TableColumn<Row> = {
  id: string;
  header: ReactNode;
  cell: (row: Row) => ReactNode;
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
  columns,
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
    columns.length + Number(!!selection) + Number(!!expansion),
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
    return [...visible].sort((a, b) => sign * compare(a, b));
  }, [rows, compare, current, server, filter]);
  const limit = Number.isFinite(pageSize)
    ? Math.max(1, Math.trunc(pageSize))
    : 10;
  const count = server ? Math.max(0, totalRows) : ordered.length;
  const totalPages = Math.max(1, Math.ceil(count / limit));
  const active = Math.max(
      0,
      Math.min(Math.trunc(page ?? localPage), totalPages - 1),
    ),
    first = active * limit;
  const visible = server ? ordered : ordered.slice(first, first + limit);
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
      <div
        className={
          'neu-table2__viewport' +
          (stickyHeader ? ' neu-table2__viewport--sticky-header' : '') +
          (striped ? ' neu-table2__viewport--striped' : '')
        }
        data-responsive={responsive}
        data-density={density}
        data-borders={borders}
        role="region"
        aria-label={caption}
        tabIndex={0}
      >
        <table className="neu-table2__table" aria-busy={loading || undefined}>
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
                      </button>
                    ) : (
                      <span className="neu-table2__header-label">
                        {column.header}
                      </span>
                    )}
                  </div>
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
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
              visible.map((row, index) => {
                const key = getRowId(row),
                  details = uid + '-' + index;
                return (
                  <Fragment key={key}>
                    <tr>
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
                      {columns.map((c) => (
                        <td
                          key={c.id}
                          data-column-header={
                            typeof c.header === 'string' ? c.header : undefined
                          }
                        >
                          {c.cell(row)}
                        </td>
                      ))}
                    </tr>
                    {expansion && expanded.has(key) && (
                      <tr className="neu-table2__detail-row" id={details}>
                        <td colSpan={span}>{expansion.render(row)}</td>
                      </tr>
                    )}
                  </Fragment>
                );
              })
            )}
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
