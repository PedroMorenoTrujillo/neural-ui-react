'use client';
import { useState, type ReactNode, type Key } from 'react';
import { useValue } from './use-value.js';
import { Select, type SelectProps } from './select.js';
import { Input } from './input.js';
import { Spinner } from './spinner.js';
import { Button } from './button.js';
import { cx } from './shared.js';
export type DataMode = 'list' | 'grid' | 'table';
export function DataView<T>({
  items,
  getKey,
  renderItem,
  label,
  viewLabel,
  viewSwitcher = true,
  toolbar,
  search,
  sort,
  footer,
  labels = ['List', 'Grid'],
  mode,
  defaultMode,
  onModeChange,
  loading,
  emptyLabel = 'No results',
  loadingLabel = 'Loading',
  columns,
}: {
  items: readonly T[];
  getKey: (item: T) => Key;
  renderItem: (item: T, mode: DataMode) => ReactNode;
  label: string;
  viewLabel?: string;
  viewSwitcher?: boolean;
  toolbar?: ReactNode;
  search?: {
    placeholder?: string;
    label: string;
    value: string;
    onValueChange: (value: string) => void;
  };
  sort?: SelectProps;
  footer?: ReactNode;
  labels?: [string, string, string?];
  mode?: DataMode;
  defaultMode?: DataMode;
  onModeChange?: (mode: DataMode) => void;
  loading?: boolean;
  emptyLabel?: string;
  loadingLabel?: string;
  columns?: readonly {
    key: string;
    label: string;
    render: (item: T) => ReactNode;
  }[];
}) {
  const [selected, set] = useValue<DataMode>(
    { value: mode, defaultValue: defaultMode, onValueChange: onModeChange },
    'list',
  );
  const modes = ['list', 'grid', 'table'] as const;
  const [focused, roving] = useState<number>();
  const index =
    focused ??
    Math.max(0, Math.min(modes.indexOf(selected), labels.length - 1));
  return (
    <section
      className={'neu-data-view neu-data-view--' + selected}
      aria-label={label}
      aria-busy={loading}
    >
      <div className="neu-data-view__toolbar">
        {search && (
          <div className="neu-data-view__search">
            <span className="neu-data-view__sr">{search.label}</span>
            <Input
              type="search"
              label=""
              aria-label={search.label}
              placeholder={search.placeholder || search.label}
              controlSize="sm"
              staticLabel
              value={search.value}
              onChange={(e) => search.onValueChange(e.target.value)}
            />
          </div>
        )}
        {sort && (
          <div className="neu-data-view__sort">
            <Select size="sm" clearable {...sort} />
          </div>
        )}
        {toolbar}
        {viewSwitcher && (
          <div
            role="group"
            aria-label={viewLabel || label}
            className="neu-data-view__modes"
            onBlur={(e) => {
              if (!e.currentTarget.contains(e.relatedTarget)) roving(undefined);
            }}
          >
            {labels.map((title, i) => (
              <Button
                key={i}
                size="sm"
                tone="neutral"
                variant="ghost"
                aria-pressed={modes[i] === selected}
                className={cx(
                  'neu-data-view__mode',
                  modes[i] === selected && 'neu-data-view__mode--active',
                )}
                tabIndex={i === index ? 0 : -1}
                onFocus={() => roving(i)}
                onClick={() => set(modes[i]!)}
                onKeyDown={(e) => {
                  if (
                    !['Home', 'End', 'ArrowLeft', 'ArrowRight'].includes(e.key)
                  )
                    return;
                  e.preventDefault();
                  const rtl =
                    getComputedStyle(e.currentTarget).direction === 'rtl';
                  const pos =
                    e.key === 'Home'
                      ? 0
                      : e.key === 'End'
                        ? labels.length - 1
                        : (i +
                            labels.length +
                            ((e.key === 'ArrowRight') !== rtl ? 1 : -1)) %
                          labels.length;
                  e.currentTarget.parentElement
                    ?.querySelectorAll('button')
                    [pos]?.focus();
                }}
              >
                {title}
              </Button>
            ))}
          </div>
        )}
      </div>
      {loading ? (
        <div className="neu-data-view__loading">
          <Spinner label={loadingLabel} size={32} />
        </div>
      ) : !items.length ? (
        <div role="status" className="neu-data-view__empty">
          {emptyLabel}
        </div>
      ) : selected === 'table' && columns?.length ? (
        <div style={{ overflowX: 'auto' }}>
          <table aria-label={label} className="neu-data-view__table">
            <thead>
              <tr>
                {columns.map((c) => (
                  <th key={c.key} scope="col">
                    {c.label}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {items.map((item) => (
                <tr key={getKey(item)}>
                  {columns.map((c) => (
                    <td key={c.key}>{c.render(item)}</td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : (
        <ul className="neu-data-view__items">
          {items.map((item) => (
            <li key={getKey(item)} className="neu-data-view__item">
              {renderItem(item, selected)}
            </li>
          ))}
        </ul>
      )}
      {footer && <div className="neu-data-view__pagination">{footer}</div>}
    </section>
  );
}
