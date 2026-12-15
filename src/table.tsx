'use client';
import { useTableWindow } from './table-window.js';
import { Button } from './button.js';
import { Radio } from './radio.js';
import { Checkbox } from './checkbox.js';
import { Fragment, useId, useMemo, useRef, useState } from 'react';
import type { ReactNode } from 'react';
export type TableColumn<Row> = {
  id: string;
  header: ReactNode;
  rowHeader?: boolean;
  cell: (row: Row) => ReactNode;
  filterInput?: ReactNode;
  headerActions?: ReactNode;
  editor?: (row: Row) => ReactNode;
  width?: number;
  pinned?: boolean;
  compare?: (left: Row, right: Row) => number;
};
export type TableSort = {
  column: string;
  direction: 'ascending' | 'descending';
};
export type TableKey = string | number;
export type TableSelection<Row> = {
  mode?: 'single' | 'multiple';
  selected?: readonly TableKey[];
  defaultSelected?: readonly TableKey[];
  onChange?: (keys: readonly TableKey[]) => void;
  label: (row: Row) => string;
  selectPageLabel: string;
  selectOnRowClick?: boolean;
  range?: boolean;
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
  slots?: {
    caption?: ReactNode;
    summary?: ReactNode;
    footer?: ReactNode;
    empty?: ReactNode;
    error?: ReactNode;
    loading?: ReactNode;
    groupHeader?: (key: string, rows: readonly Row[]) => ReactNode;
    paginator?: (
      page: number,
      totalPages: number,
      go: (page: number) => void,
    ) => ReactNode;
  };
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
  paginationPosition?: 'top' | 'bottom' | 'both';
  renderPageSize?: () => ReactNode;
  renderPageJump?: (
    page: number,
    total: number,
    go: (page: number) => void,
  ) => ReactNode;
  announceChanges?: boolean;
  navigation?: 'native' | 'rows' | 'cells';
  wrapNavigation?: boolean;
  onSortClear?: () => void;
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
    firstPage?: string;
    lastPage?: string;
    page?: string;
    next?: string;
    pagination?: string;
    range?: (start: number, end: number, total: number) => string;
  };
};
export function Table<Row>({
  rows,
  columns: allColumns,
  toolbar,
  slots,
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
  renderPageSize,
  renderPageJump,
  paginationPosition = 'bottom',
  announceChanges = true,
  navigation = 'native',
  wrapNavigation = false,
  onSortClear,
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
  const single = selection?.mode === 'single';
  const selectionKeys = selection?.selected ?? picked;
  const selected = new Set(single ? selectionKeys.slice(0, 1) : selectionKeys),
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
    if (single) {
      if (checked && keys.length) {
        const only = [keys[0]!];
        if (!selection?.selected) pick(only);
        selection?.onChange?.(only);
      }
      return;
    }
    const next = new Set(selected);
    keys.forEach((id) => (checked ? next.add(id) : next.delete(id)));
    const values = Array.from(next);
    if (!selection?.selected) pick(values);
    selection?.onChange?.(values);
  }
  const anchor = useRef<TableKey | undefined>(undefined);
  function selectRow(key: TableKey, checked: boolean, shift: boolean) {
    const from =
      anchor.current === undefined ? -1 : selectable.indexOf(anchor.current);
    const to = selectable.indexOf(key);
    if (to < 0) return;
    if (!single && shift && selection?.range && from >= 0) {
      choose(
        selectable.slice(Math.min(from, to), Math.max(from, to) + 1),
        checked,
      );
    } else {
      anchor.current = key;
      choose([key], checked);
    }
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
  // A row-group header only describes the rows of its own tbody.
  const sections: { name?: string; start: number; rows: readonly Row[] }[] = [];
  if (groups.size && !loading) {
    let start = 0;
    for (const [name, rows] of groups) {
      sections.push({ name, start, rows });
      start += rows.length;
    }
  } else {
    sections.push({
      start: win.start,
      rows: visible.slice(win.start, win.end),
    });
  }
  const filters = columns.some((c) => c.filterInput != null);

  const selectable = visible
    .filter((r) => !selection?.isDisabled?.(r))
    .map(getRowId);
  const all = selectable.length > 0 && selectable.every((k) => selected.has(k));
  const mixed = !all && selectable.some((k) => selected.has(k));
  function changeSort(column: string) {
    if (
      onSortClear &&
      current?.column === column &&
      current.direction === 'descending'
    ) {
      if (sort === undefined) setSortLocal(null);
      onSortClear();
      setPage(0);
      return;
    }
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
  const hasPager = !loading && (totalPages > 1 || !!renderPageSize);
  const report = !hasPager
    ? ''
    : (labels?.range?.(
        first + 1,
        Math.min(first + visible.length, count),
        count,
      ) ??
      [first + 1, Math.min(first + visible.length, count)].join('–') +
        ' / ' +
        count);
  const error = slots?.error != null;
  const pager = (position: 'top' | 'bottom') =>
    !error &&
    hasPager && (
      <nav
        className="neu-table2__pagination"
        aria-label={labels?.pagination ?? 'Pagination'}
      >
        {slots?.paginator ? (
          slots.paginator(active, totalPages, (n) => {
            if (Number.isFinite(n))
              setPage(Math.max(0, Math.min(totalPages - 1, Math.trunc(n))));
          })
        ) : (
          <>
            {([-2, -1, 1, 2] as const).map((offset) => {
              const backward = offset < 0;
              const edge = Math.abs(offset) === 2;
              const target = edge
                ? backward
                  ? 0
                  : totalPages - 1
                : active + offset;
              const name = edge
                ? backward
                  ? (labels?.firstPage ?? 'First page')
                  : (labels?.lastPage ?? 'Last page')
                : backward
                  ? (labels?.previous ?? 'Previous')
                  : (labels?.next ?? 'Next');
              return (
                <Fragment key={offset}>
                  {offset === 1 &&
                    Array.from({ length: Math.min(5, totalPages) }, (_, i) => {
                      const index =
                        Math.max(0, Math.min(active - 2, totalPages - 5)) + i;
                      return (
                        <Button
                          key={index}
                          size="sm"
                          variant="ghost"
                          className="neu-table2__page-number"
                          aria-label={
                            (labels?.page ?? 'Page') + ' ' + (index + 1)
                          }
                          aria-current={index === active ? 'page' : undefined}
                          onClick={() => setPage(index)}
                        >
                          {index + 1}
                        </Button>
                      );
                    })}
                  <Button
                    size="sm"
                    variant="ghost"
                    className="neu-table2__page-control"
                    aria-label={name}
                    disabled={
                      backward ? active === 0 : active + 1 >= totalPages
                    }
                    onClick={() => setPage(target)}
                  >
                    <svg
                      aria-hidden="true"
                      width="16"
                      height="16"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="1.8"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    >
                      <path
                        d={
                          backward
                            ? edge
                              ? 'M7 5v14m10-14-7 7 7 7'
                              : 'm15 5-7 7 7 7'
                            : edge
                              ? 'M17 5v14M7 5l7 7-7 7'
                              : 'm9 5 7 7-7 7'
                        }
                      />
                    </svg>
                  </Button>
                </Fragment>
              );
            })}
            {renderPageJump?.(active, totalPages, (n) =>
              setPage(Math.max(0, Math.min(totalPages - 1, Math.trunc(n)))),
            )}
            {renderPageSize?.()}
          </>
        )}
        {report && (
          <span
            className="neu-table2__pagination-report"
            aria-live={
              announceChanges &&
              (position === 'bottom' || paginationPosition === 'top')
                ? 'polite'
                : 'off'
            }
          >
            {report}
          </span>
        )}
      </nav>
    );
  const [roving, setRoving] = useState<[number, number]>([0, 0]);
  const activeRow =
    roving[0] >= win.start && roving[0] < win.end ? roving[0] : win.start;
  const activeCol = Math.min(roving[1], columns.length - 1);
  function navigate(e: React.KeyboardEvent<HTMLTableSectionElement>) {
    if (navigation === 'native' || e.altKey || e.metaKey || e.ctrlKey) return;
    const target = e.target as HTMLElement;
    if (!target.matches('[data-neu-row],[data-neu-cell]')) return;
    const row = target.closest<HTMLElement>('[data-neu-row]')!;
    const index = Number(row.dataset.neuRow);
    const col = Number(target.dataset.neuCell ?? 0);
    if ((e.key === ' ' || e.key === 'Enter') && selection) {
      e.preventDefault();
      const id = getRowId(visible[index]!);
      selectRow(id, !selected.has(id), e.shiftKey);
      return;
    }
    const rtl = getComputedStyle(target).direction === 'rtl';
    const dx =
      e.key === 'ArrowRight'
        ? rtl
          ? -1
          : 1
        : e.key === 'ArrowLeft'
          ? rtl
            ? 1
            : -1
          : 0;
    const dy = e.key === 'ArrowDown' ? 1 : e.key === 'ArrowUp' ? -1 : 0;
    if (
      !dy &&
      !(navigation === 'cells' && dx) &&
      e.key !== 'Home' &&
      e.key !== 'End'
    )
      return;
    e.preventDefault();
    const bound = (i: number, n: number) =>
      wrapNavigation ? (i + n) % n : Math.min(Math.max(0, i), n - 1);
    const y =
      e.key === 'Home'
        ? 0
        : e.key === 'End'
          ? visible.length - 1
          : bound(index + dy, visible.length);
    const x = bound(col + dx, Math.max(1, columns.length));
    const table = e.currentTarget.closest('table')!;
    const selector =
      ':scope > tbody > [data-neu-row="' +
      y +
      '"]' +
      (navigation === 'cells' ? ' [data-neu-cell="' + x + '"]' : '');
    const destination = table.querySelector<HTMLElement>(selector);
    if (destination) destination.focus();
    else if (windowed) {
      win.jump(y);
      requestAnimationFrame(() => {
        if (
          document.activeElement === target ||
          document.activeElement === document.body
        )
          table.querySelector<HTMLElement>(selector)?.focus();
      });
    }
  }
  const columnProps = (column: TableColumn<Row>) => ({
    'data-neu-pinned': column.pinned || undefined,
    style: column.width
      ? { minWidth: column.width, width: column.width }
      : undefined,
  });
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
      {paginationPosition !== 'bottom' && pager('top')}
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
            {slots?.caption ?? caption}
          </caption>
          <thead>
            <tr>
              {selection && (
                <th scope="col" className="neu-table2__selection-column">
                  {single ? (
                    <span className="neu-table2__visually-hidden">
                      {selection.selectPageLabel}
                    </span>
                  ) : (
                    <span className="neu-table2__check">
                      <Checkbox
                        label=""
                        indeterminate={mixed}
                        aria-label={selection.selectPageLabel}
                        disabled={loading || !selectable.length}
                        checked={all}
                        onChange={(e) => choose(selectable, e.target.checked)}
                      />
                    </span>
                  )}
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
                  {...columnProps(column)}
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
                    {column.headerActions}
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
                  <td
                    className="neu-table2__selection-column"
                    aria-hidden="true"
                  />
                )}
                {expansion && (
                  <td
                    className="neu-table2__expansion-column"
                    aria-hidden="true"
                  />
                )}
                {columns.map((c) => (
                  <td {...columnProps(c)} key={c.id}>
                    {c.filterInput != null && (
                      <div className="neu-table2__row-filter">
                        {c.filterInput}
                      </div>
                    )}
                  </td>
                ))}
                {rowActions && (
                  <td className="neu-table2__edit-column" aria-hidden="true" />
                )}
              </tr>
            )}
          </thead>
          {error ? (
            <tbody>
              <tr>
                <td colSpan={span}>
                  <div role="alert">{slots.error}</div>
                </td>
              </tr>
            </tbody>
          ) : (
            sections.map(({ name: group, start, rows }) => (
              <tbody key={group ?? 'rows'} onKeyDown={navigate}>
                {!loading &&
                  win.spacer('before', 'neu-table2__virtual-spacer', span)}
                {loading || !ordered.length ? (
                  <tr className="neu-table2__state-row">
                    <td colSpan={span}>
                      <span className="neu-table2__state" role="status">
                        {loading
                          ? (slots?.loading ?? labels?.loading ?? 'Loading…')
                          : (slots?.empty ?? labels?.empty ?? 'No results')}
                      </span>
                    </td>
                  </tr>
                ) : (
                  rows.map((row, offset) => {
                    const index = start + offset;
                    const key = getRowId(row),
                      details = uid + '-' + index;
                    return (
                      <Fragment key={key}>
                        {group !== undefined && offset === 0 && (
                          <tr
                            className="neu-table2__group-row"
                            data-group-id={group}
                          >
                            <th colSpan={span} scope="rowgroup">
                              {slots?.groupHeader?.(group, rows) ?? group}
                            </th>
                          </tr>
                        )}
                        <tr
                          data-neu-row={index}
                          tabIndex={
                            navigation === 'rows'
                              ? index === activeRow
                                ? 0
                                : -1
                              : undefined
                          }
                          onFocus={
                            navigation === 'rows'
                              ? (e) => {
                                  if (e.target === e.currentTarget)
                                    setRoving([index, 0]);
                                }
                              : undefined
                          }
                          onClick={
                            selection?.selectOnRowClick
                              ? (e) => {
                                  if (
                                    (e.target as HTMLElement).closest(
                                      'button,a,input,label,textarea,select,[contenteditable],[data-neu-selection-stop]',
                                    )
                                  )
                                    return;
                                  selectRow(
                                    key,
                                    !selected.has(key),
                                    e.shiftKey,
                                  );
                                }
                              : undefined
                          }
                          style={win.style}
                          aria-rowindex={
                            windowed ? index + (filters ? 3 : 2) : undefined
                          }
                        >
                          {selection && (
                            <td className="neu-table2__selection-column">
                              {single ? (
                                <Radio
                                  label=""
                                  aria-label={selection.label(row)}
                                  name={uid + '-row'}
                                  disabled={selection.isDisabled?.(row)}
                                  checked={selected.has(key)}
                                  onChange={() => selectRow(key, true, false)}
                                />
                              ) : (
                                <span className="neu-table2__check">
                                  <Checkbox
                                    label=""
                                    aria-label={selection.label(row)}
                                    disabled={selection.isDisabled?.(row)}
                                    checked={selected.has(key)}
                                    onChange={(e) =>
                                      selectRow(
                                        key,
                                        e.target.checked,
                                        'shiftKey' in e.nativeEvent &&
                                          !!e.nativeEvent.shiftKey,
                                      )
                                    }
                                  />
                                </span>
                              )}
                            </td>
                          )}
                          {expansion && (
                            <td className="neu-table2__expansion-column">
                              <button
                                className="neu-action neu-table2__disclosure"
                                type="button"
                                aria-label={expansion.label(row)}
                                aria-expanded={expanded.has(key)}
                                aria-controls={
                                  expanded.has(key) ? details : undefined
                                }
                                onClick={() => toggle(key)}
                              >
                                <svg
                                  width="16"
                                  height="16"
                                  viewBox="0 0 24 24"
                                  fill="none"
                                  stroke="currentColor"
                                  strokeWidth="2"
                                  aria-hidden="true"
                                >
                                  <path
                                    strokeLinecap="round"
                                    strokeLinejoin="round"
                                    d="m9 5 7 7-7 7"
                                  />
                                </svg>
                              </button>
                            </td>
                          )}
                          {columns.map((c, col) => {
                            const Cell = c.rowHeader ? 'th' : 'td';
                            return (
                              <Cell
                                {...columnProps(c)}
                                data-neu-cell={
                                  navigation === 'cells' ? col : undefined
                                }
                                tabIndex={
                                  navigation === 'cells'
                                    ? index === activeRow && col === activeCol
                                      ? 0
                                      : -1
                                    : undefined
                                }
                                onFocus={
                                  navigation === 'cells'
                                    ? (e) => {
                                        if (e.target === e.currentTarget)
                                          setRoving([index, col]);
                                      }
                                    : undefined
                                }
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
                        {offset === rows.length - 1 &&
                          groupFooter &&
                          group !== undefined && (
                            <tr
                              className="neu-table2__group-footer"
                              data-group-id={group}
                            >
                              <td colSpan={span}>{groupFooter(group, rows)}</td>
                            </tr>
                          )}
                      </Fragment>
                    );
                  })
                )}
                {!loading &&
                  win.spacer('after', 'neu-table2__virtual-spacer', span)}
              </tbody>
            ))
          )}
          {!error && slots?.footer != null && (
            <tfoot>
              <tr>
                <td colSpan={span}>{slots.footer}</td>
              </tr>
            </tfoot>
          )}
        </table>
      </div>
      {!error && slots?.summary}
      {paginationPosition !== 'top' && pager('bottom')}
    </div>
  );
}
