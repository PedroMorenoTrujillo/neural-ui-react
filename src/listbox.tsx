'use client';
import { useMemo } from 'react';
import {
  Fragment,
  useId,
  useRef,
  useState,
  useEffect,
  type ReactNode,
} from 'react';
import { cx } from './shared.js';
import { useOptionWindow } from './option-window.js';
import type { NativeSelectProps, Option } from './select.js';

export type ListboxProps = Omit<
  NativeSelectProps,
  'onKeyDown' | 'onFocus' | 'onBlur' | 'onClick' | 'onKeyUp'
> &
  Pick<
    React.ComponentProps<'div'>,
    'onKeyDown' | 'onFocus' | 'onBlur' | 'onClick' | 'onKeyUp'
  > & {
    autoOptionFocus?: boolean;
    checkmark?: boolean;
    focusOnHover?: boolean;
    highlightOnSelect?: boolean;
    listStyleClass?: string;
    metaKeySelection?: boolean;
    selectOnFocus?: boolean;
    striped?: boolean;
    fluid?: boolean;
    dataFirst?: number;
    totalItems?: number;
    virtualScrollItemSize?: number;
    virtualScrollViewportItems?: number;
    virtualScrollBuffer?: number;
    scrollHeight?: string;
    onLoadMore?: () => void;
    filterLabel?: string;
    filterValue?: string;
    onFilterChange?: (value: string) => void;
    noResultsLabel?: string;
    onReorder?: (source: string, target: string) => void;
    onActivate?: (values: string[]) => void;
    onValueChange?: (values: string[]) => void;
    searchable?: boolean;
    searchLabel?: string;
    toggleAll?: boolean;
    toggleAllLabel?: string;
    checkbox?: boolean;
    slots?: {
      option?: (option: Option, selected: boolean) => React.ReactNode;
      group?: (name: string) => React.ReactNode;
      filter?: React.ReactNode;
      empty?: React.ReactNode;
      noResults?: React.ReactNode;
      loader?: React.ReactNode;
      indicator?: (selected: boolean) => React.ReactNode;
    };
    header?: ReactNode;
    footer?: ReactNode;
    hint?: string;
    loading?: boolean;
    loadingLabel?: string;
    emptyLabel?: string;
    virtualScroll?: boolean;
    groupBy?: (value: string) => string;
    readOnly?: boolean;
  };
const values = (value: NativeSelectProps['value']) =>
  value == null ? [] : [value].flat().map(String);
export function Listbox({
  size,
  label,
  options,
  id,
  value,
  defaultValue,
  multiple = false,
  required,
  disabled,
  readOnly,
  slots,
  header,
  footer,
  hint,
  loading = false,
  loadingLabel = 'Loading',
  emptyLabel = 'No results',
  searchable,
  searchLabel = 'Search',
  toggleAll,
  toggleAllLabel = 'Select all',
  checkbox = multiple,
  virtualScroll,
  groupBy,
  onValueChange,
  autoOptionFocus,
  checkmark,
  focusOnHover,
  highlightOnSelect,
  listStyleClass,
  metaKeySelection,
  selectOnFocus,
  striped,
  fluid,
  dataFirst,
  totalItems,
  virtualScrollItemSize,
  virtualScrollViewportItems,
  virtualScrollBuffer,
  scrollHeight,
  onLoadMore,
  filterLabel,
  filterValue,
  onFilterChange,
  noResultsLabel,
  onReorder,
  onActivate,
  onChange,
  onClick,
  onKeyUp,
  onKeyDown,
  onFocus,
  onBlur,
  autoFocus,
  tabIndex,
  className,
  style,
  'aria-describedby': described,
  'aria-label': ariaLabel,
  'aria-labelledby': labelledBy,
  ...native
}: ListboxProps) {
  const uid = useId(),
    field = id ?? uid,
    box = useRef<HTMLDivElement>(null),
    root = useRef<HTMLDivElement>(null);
  const [chosen, select] = useState(() => values(defaultValue)),
    [localQuery, setQuery] = useState(''),
    [cursor, move] = useState(-1),
    [focused, focus] = useState(false);
  const dragged = useRef<string>(undefined);
  const query = filterValue ?? localQuery;
  function filter(value: string) {
    if (filterValue === undefined) setQuery(value);
    onFilterChange?.(value);
  }
  const selection = useMemo(
    () => (value === undefined ? chosen : values(value)),
    [value, chosen],
  );
  const selected = useMemo(
    () => new Set(multiple ? selection : selection.slice(0, 1)),
    [multiple, selection],
  );
  const term = searchable ? query.trim().toLocaleLowerCase() : '';
  const visible = useMemo(
    () =>
      !term
        ? options
        : options.filter((o) => o.label.toLocaleLowerCase().includes(term)),
    [options, term],
  );
  const enabled = useMemo(
    () => visible.flatMap((o, i) => (o.disabled ? [] : [i])),
    [visible],
  );
  const { all, some, first } = useMemo(() => {
    let first = -1,
      count = 0;
    for (const i of enabled)
      if (selected.has(visible[i]!.value)) {
        if (first < 0) first = i;
        count++;
      }
    return {
      all: count > 0 && count === enabled.length,
      some: count > 0,
      first,
    };
  }, [visible, selected, enabled]);
  const active =
    visible[cursor] && !visible[cursor].disabled
      ? cursor
      : first >= 0
        ? first
        : autoOptionFocus === false
          ? -1
          : (enabled[0] ?? -1);
  const nativeOptions = useMemo(
    () =>
      options.map((o) => (
        <option key={o.value} value={o.value} disabled={o.disabled}>
          {o.label}
        </option>
      )),
    [options],
  );
  const announcement = useMemo(
    () =>
      options
        .filter((o) => selected.has(o.value))
        .map((o) => o.label)
        .join(', '),
    [options, selected],
  );
  const windowed = useOptionWindow<HTMLDivElement>(
    !!virtualScroll && !groupBy,
    visible.length,
    active,
    virtualScrollViewportItems ??
      (Number.isFinite(size) ? Math.max(8, Math.ceil(size ?? 8)) : 8),
    virtualScrollItemSize,
    virtualScrollBuffer,
  );
  const buffer = useRef({ key: '', time: 0 });
  useEffect(() => {
    const form = root.current?.querySelector<HTMLSelectElement>(
      'select.neu-listbox__native',
    )?.form;
    if (!form) return;
    function reset() {
      select(values(defaultValue));
      move(-1);
      filter('');
    }
    form.addEventListener('reset', reset);
    return () => form.removeEventListener('reset', reset);
  }, [defaultValue, native.form]);
  useEffect(() => {
    if (focused && active >= 0)
      document
        .getElementById(uid + '-' + active)
        ?.scrollIntoView({ block: 'nearest' });
  }, [active, focused, uid]);
  function commit(next: Set<string>) {
    const el = root.current?.querySelector<HTMLSelectElement>(
      'select.neu-listbox__native',
    );
    if (!el || readOnly || disabled) return;
    for (const option of el.options) option.selected = next.has(option.value);
    el.dispatchEvent(new Event('change', { bubbles: true }));
  }
  function choose(i: number, toggle: boolean, exclusive = false) {
    const option = visible[i];
    if (!option || option.disabled || disabled) return;
    move(i);
    if (!toggle && (multiple || selectOnFocus === false)) return;
    const next = multiple && !exclusive ? new Set(selected) : new Set<string>();
    if (next.has(option.value)) next.delete(option.value);
    else next.add(option.value);
    commit(next);
  }
  useEffect(() => {
    if (autoFocus) box.current?.focus();
  }, [autoFocus]);
  const invalid =
    !!native['aria-invalid'] || (!!required && !selected.size && !disabled);
  const description =
    [described, hint && uid + '-hint'].filter(Boolean).join(' ') || undefined;
  return (
    <div
      ref={root}
      className={cx(
        'neu-listbox',
        striped && 'neu-listbox--striped',
        fluid && 'neu-listbox--fluid',
        disabled && 'neu-listbox--disabled',
        invalid && 'neu-listbox--invalid',
        className,
      )}
      style={style}
    >
      <span
        className="neu-listbox__label"
        id={uid + '-label'}
        onClick={() => box.current?.focus()}
      >
        {label}
      </span>
      {header != null && <div className="neu-listbox__header">{header}</div>}
      {searchable && (
        <div className="neu-listbox__filter">
          {slots?.filter}
          <input
            type="search"
            className="neu-listbox__search"
            aria-label={filterLabel || searchLabel}
            placeholder={searchLabel}
            disabled={disabled}
            value={query}
            onChange={(e) => {
              filter(e.target.value);
              move(-1);
            }}
            onKeyDown={(e) => {
              if (e.key === 'ArrowDown') {
                e.preventDefault();
                box.current?.focus();
              }
            }}
          />
        </div>
      )}
      {multiple && checkbox && toggleAll && (
        <button
          className="neu-listbox__toggle-all"
          type="button"
          role="checkbox"
          aria-checked={all || (some ? 'mixed' : false)}
          disabled={disabled || readOnly || !enabled.length}
          onClick={() => {
            const next = new Set(selected);
            for (const i of enabled) {
              const key = visible[i]!.value;
              if (all) next.delete(key);
              else next.add(key);
            }
            commit(next);
          }}
        >
          <span
            className="neu-listbox__indicator neu-listbox__indicator--checkbox"
            aria-hidden="true"
          >
            {all ? '✓' : some ? '−' : ''}
          </span>
          <span>{toggleAllLabel}</span>
        </button>
      )}
      <div
        {...windowed.viewport}
        ref={(node) => {
          box.current = node;
          if (windowed.viewport.ref) windowed.viewport.ref.current = node;
        }}
        id={field}

        role="listbox"
        className={cx('neu-listbox__options', listStyleClass)}
        onScroll={(e) => {
          windowed.viewport.onScroll?.();
          const target = e.currentTarget;
          if (
            !loading &&
            target.scrollTop + target.clientHeight >= target.scrollHeight - 1 &&
            options.length + (dataFirst ?? 0) < (totalItems ?? 0)
          )
            onLoadMore?.();
        }}
        tabIndex={disabled ? -1 : (tabIndex ?? 0)}
        aria-label={ariaLabel}
        aria-labelledby={labelledBy ?? (ariaLabel ? undefined : uid + '-label')}
        aria-describedby={description}
        aria-invalid={native['aria-invalid'] ?? (invalid || undefined)}
        aria-activedescendant={active >= 0 ? uid + '-' + active : undefined}
        aria-multiselectable={multiple || undefined}
        aria-required={required}
        aria-readonly={readOnly}
        aria-disabled={disabled}
        aria-busy={loading}
        style={{
          ...windowed.viewport.style,
          ...{
            '--neu-listbox-item-size': virtualScrollItemSize
              ? virtualScrollItemSize + 'px'
              : undefined,
          },
          maxHeight:
            scrollHeight ??
            (windowed.viewport.style && virtualScrollViewportItems
              ? windowed.viewport.style.maxHeight
              : undefined) ??
            (size === undefined
              ? '18rem'
              : 'calc(' +
                Math.max(2, size) +
                ' * (1lh + 1.25rem) + 0.75rem + 2px)'),
        }}
        onClick={onClick}
        onKeyUp={onKeyUp}
        onFocus={(e) => {
          focus(true);
          onFocus?.(e);
        }}
        onBlur={(e) => {
          focus(false);
          onBlur?.(e);
        }}
        onKeyDown={(e) => {
          onKeyDown?.(e);
          if (
            onReorder &&
            !e.defaultPrevented &&
            e.altKey &&
            !disabled &&
            !readOnly &&
            active >= 0 &&
            (e.key === 'ArrowDown' || e.key === 'ArrowUp')
          ) {
            e.preventDefault();
            const destination =
              enabled[enabled.indexOf(active) + (e.key === 'ArrowUp' ? -1 : 1)];
            if (destination !== undefined) {
              onReorder(visible[active]!.value, visible[destination]!.value);
              move(destination);
            }
            return;
          }
          if (
            disabled ||
            e.defaultPrevented ||
            e.nativeEvent.isComposing ||
            e.metaKey ||
            e.ctrlKey ||
            e.altKey ||
            !enabled.length
          )
            return;
          const at = enabled.indexOf(active);
          let i: number | undefined;
          switch (e.key) {
            case 'Home':
              i = enabled[0];
              break;
            case 'End':
              i = enabled.at(-1);
              break;
            case 'ArrowDown':
              i = enabled[at + 1] ?? active;
              break;
            case 'ArrowUp':
              i = (at < 0 ? enabled.at(-1) : enabled[at - 1]) ?? active;
              break;
            case 'Enter':
            case ' ':
              e.preventDefault();
              if (e.key === 'Enter' && onActivate && selected.size)
                onActivate([...selected]);
              else {
                choose(active, true);
                const o = visible[active];
                if (e.key === 'Enter' && o && !o.disabled)
                  onActivate?.([o.value]);
              }
              return;
            default:
              if (e.key.length !== 1) return;
              const key =
                (e.timeStamp - buffer.current.time < 550
                  ? buffer.current.key
                  : '') + e.key.toLocaleLowerCase();
              buffer.current = { key, time: e.timeStamp };
              i = enabled.find((k) =>
                visible[k]!.label.toLocaleLowerCase().startsWith(key),
              );
          }
          if (i !== undefined) {
            e.preventDefault();
            choose(i, false);
          }
        }}
      >
        {windowed.top > 0 && (
          <div
            className="neu-listbox__spacer"
            aria-hidden="true"
            style={{ height: windowed.top }}
          />
        )}
        {windowed.rows.map((i) => {
          const option = visible[i]!,
            checked = selected.has(option.value);
          return (
            <Fragment key={option.value}>
              {groupBy &&
                (i === 0 ||
                  groupBy(option.value) !== groupBy(visible[i - 1]!.value)) && (
                  <div className="neu-listbox__group" role="presentation">
                    {slots?.group?.(groupBy(option.value)) ??
                      groupBy(option.value)}
                  </div>
                )}
              <div
                id={uid + '-' + i}
                role="option"
                aria-selected={checked}
                aria-setsize={Math.max(
                  totalItems ?? 0,
                  visible.length + (dataFirst ?? 0),
                )}
                aria-posinset={i + 1 + (dataFirst ?? 0)}
                aria-disabled={option.disabled}
                style={windowed.style(i)}
                className={cx(
                  'neu-listbox__option',
                  checked &&
                    highlightOnSelect !== false &&
                    'neu-listbox__option--selected',
                  focused && active === i && 'neu-listbox__option--active',
                  option.disabled && 'neu-listbox__option--disabled',
                )}
                draggable={
                  !!onReorder && !disabled && !readOnly && !option.disabled
                }
                onDragStart={(e) => {
                  dragged.current = option.value;
                  e.dataTransfer.setData('text/plain', option.label);
                }}
                onDragOver={(e) => {
                  if (
                    onReorder &&
                    dragged.current !== undefined &&
                    !option.disabled
                  )
                    e.preventDefault();
                }}
                onDragEnd={() => {
                  dragged.current = undefined;
                }}
                onDrop={(e) => {
                  e.preventDefault();
                  if (
                    !disabled &&
                    !readOnly &&
                    !option.disabled &&
                    dragged.current !== undefined &&
                    dragged.current !== option.value
                  )
                    onReorder?.(dragged.current, option.value);
                  dragged.current = undefined;
                }}
                onMouseMove={() => {
                  if (
                    focusOnHover &&
                    !disabled &&
                    !option.disabled &&
                    i !== active
                  ) {
                    if (selectOnFocus) choose(i, false);
                    else move(i);
                  }
                }}
                onMouseDown={(e) => {
                  if (!onReorder) e.preventDefault();
                }}
                onClick={(e) => {
                  if (!disabled) box.current?.focus();
                  choose(
                    i,
                    true,
                    !!metaKeySelection && !e.metaKey && !e.ctrlKey,
                  );
                }}
              >
                {(checkbox ||
                  checkmark ||
                  (highlightOnSelect === false && checked)) && (
                  <span
                    className={cx(
                      'neu-listbox__indicator',
                      checkbox && 'neu-listbox__indicator--checkbox',
                    )}
                    aria-hidden="true"
                  >
                    {slots?.indicator?.(checked) ?? (checked ? '✓' : '')}
                  </span>
                )}
                <span className="neu-listbox__option-content">
                  {slots?.option?.(option, checked) ?? option.label}
                </span>
              </div>
            </Fragment>
          );
        })}
        {windowed.bottom > 0 && (
          <div
            className="neu-listbox__spacer"
            aria-hidden="true"
            style={{ height: windowed.bottom }}
          />
        )}
      </div>
      {!visible.length && (
        <div
          className={loading ? 'neu-listbox__loader' : 'neu-listbox__empty'}
          role="status"
        >
          {loading
            ? (slots?.loader ?? loadingLabel)
            : term
              ? (slots?.noResults ?? noResultsLabel ?? emptyLabel)
              : (slots?.empty ?? emptyLabel)}
        </div>
      )}
      {footer != null && <div className="neu-listbox__footer">{footer}</div>}
      {hint && (
        <p className="neu-listbox__hint" id={uid + '-hint'}>
          {hint}
        </p>
      )}
      <span className="neu-listbox__live" aria-live="polite" aria-atomic="true">
        {announcement}
      </span>
      <select
        {...native}
        className="neu-listbox__native"
        tabIndex={-1}
        aria-hidden="true"
        disabled={disabled}
        multiple={multiple}
        required={required}
        value={multiple ? [...selected] : ([...selected][0] ?? '')}
        onInvalid={(e) => {
          native.onInvalid?.(e);
          if (!e.defaultPrevented) {
            e.preventDefault();
            box.current?.focus();
          }
        }}
        onChange={(e) => {
          const next = Array.from(e.target.selectedOptions, (o) => o.value);
          if (value === undefined) select(next);
          onChange?.(e);
          onValueChange?.(next);
        }}
      >
        {!multiple && !options.some((o) => o.value === '') && (
          <option value="" disabled />
        )}
        {nativeOptions}
      </select>
    </div>
  );
}
