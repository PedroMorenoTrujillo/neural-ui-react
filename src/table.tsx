'use client';
import { useMemo, useState } from 'react';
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
export type TableProps<Row> = {
  rows: readonly Row[];
  columns: readonly TableColumn<Row>[];
  getRowId: (row: Row) => string | number;
  caption: string;
  density?: 'normal' | 'compact' | 'relaxed';
  borders?: 'rows' | 'cells' | 'none';
  striped?: boolean;
  responsive?: 'contained-scroll' | 'stacked';
  showCaption?: boolean;
  pageSize?: number;
  sort?: TableSort | null;
  defaultSort?: TableSort | null;
  onSortChange?: (sort: TableSort) => void;
  loading?: boolean;
  labels?: {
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
  showCaption = true,
  pageSize = 10,
  sort,
  defaultSort = null,
  onSortChange,
  loading = false,
  labels,
}: TableProps<Row>) {
  const [sortLocal, setSortLocal] = useState<TableSort | null>(defaultSort);
  const [page, setPage] = useState(0);
  const current = sort === undefined ? sortLocal : sort;
  const compare = columns.find((c) => c.id === current?.column)?.compare;
  const ordered = useMemo(() => {
    if (!compare || !current) return rows;
    const sign = current.direction === 'ascending' ? 1 : -1;
    return [...rows].sort((a, b) => sign * compare(a, b));
  }, [rows, compare, current]);
  const limit = Number.isFinite(pageSize)
    ? Math.max(1, Math.trunc(pageSize))
    : 10;
  const totalPages = Math.max(1, Math.ceil(ordered.length / limit));
  const active = Math.min(page, totalPages - 1);
  const first = active * limit;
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
                  {column.compare ? (
                    <button type="button" onClick={() => changeSort(column.id)}>
                      {column.header}{' '}
                      <span aria-hidden="true">
                        {current?.column === column.id
                          ? current.direction === 'ascending'
                            ? '↑'
                            : '↓'
                          : '↕'}
                      </span>
                    </button>
                  ) : (
                    column.header
                  )}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {loading || !ordered.length ? (
              <tr>
                <td colSpan={Math.max(1, columns.length)}>
                  <span role="status">
                    {loading
                      ? (labels?.loading ?? 'Loading…')
                      : (labels?.empty ?? 'No results')}
                  </span>
                </td>
              </tr>
            ) : (
              ordered.slice(first, first + limit).map((row) => (
                <tr key={getRowId(row)}>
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
              ))
            )}
          </tbody>
        </table>
      </div>
      {!loading && totalPages > 1 && (
        <nav
          className="neu-react-table__footer"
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
              Math.min(first + limit, ordered.length),
              ordered.length,
            ) ??
              [first + 1, Math.min(first + limit, ordered.length)].join('–') +
                ' / ' +
                ordered.length}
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
