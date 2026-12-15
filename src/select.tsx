'use client';
import { useMemo } from 'react';
import { useOptionWindow } from './option-window.js';
import {
  Fragment,
  useLayoutEffect,
  useId,
  useState,
  useRef,
  useEffect,
} from 'react';
import { cx, type State } from './shared.js';
import { useValue } from './use-value.js';
import type { ComponentProps } from 'react';
export type Option = {
  label: string;
  group?: string;
  value: string;
  disabled?: boolean;
};
export type NativeSelectProps = Omit<ComponentProps<'select'>, 'children'> & {
  label: string;
  options: readonly Option[];
};
export function NativeSelect({
  label,
  options,
  className,
  ...props
}: NativeSelectProps) {
  const list = props.multiple || (props.size ?? 1) > 1;
  return (
    <label className={list ? 'neu-listbox' : 'neu-select'}>
      <span className={list ? 'neu-listbox__label' : 'neu-select__label'}>
        {label}
      </span>
      <select
        {...props}
        className={[
          list ? 'neu-listbox__options' : 'neu-select__trigger',
          className,
        ]
          .filter(Boolean)
          .join(' ')}
      >
        {options.map((o) => (
          <option
            className={list ? 'neu-listbox__option' : undefined}
            key={o.value}
            disabled={o.disabled}
            value={o.value}
          >
            {o.label}
          </option>
        ))}
      </select>
      {!list && (
        <svg
          aria-hidden="true"
          className="neu-select__chevron"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
        >
          <path d="M6 9l6 6 6-6" />
        </svg>
      )}
    </label>
  );
}

type Fields = {
  open?: boolean;
  defaultOpen?: boolean;
  onOpenChange?: (open: boolean) => void;
  filterValue?: string;
  defaultFilterValue?: string;
  onFilterChange?: (filter: string) => void;
  resetFilterOnHide?: boolean;
  autoFocusFilter?: boolean;
  autoOptionFocus?: boolean;
  focusOnHover?: boolean;
  selectOnFocus?: boolean;
  checkmark?: boolean;
  showChips?: boolean;
  autoComplete?: string;
  autoFocus?: boolean;
  tabIndex?: number;
  'aria-label'?: string;
  'aria-describedby'?: string;
  'aria-labelledby'?: string;
  'aria-invalid'?: boolean;
  filterLabel?: string;
  clearAllLabel?: string;
  noResultsLabel?: string;
  scrollHeight?: string;
  virtualScrollItemSize?: number;
  virtualScrollVisibleItems?: number;
  virtualScrollBuffer?: number;
  dataFirst?: number;
  totalItems?: number;
  onLoadMore?: () => void;

  label: string;
  options: readonly Option[];
  staticLabel?: boolean;
  placeholder?: string;
  name?: string;
  id?: string;
  disabled?: boolean;
  required?: boolean;
  readOnly?: boolean;
  hint?: string;
  error?: string;
  className?: string;
  size?: 'sm' | 'md' | 'lg';
  variant?: 'outline' | 'solid';
  fluid?: boolean;
  slots?: {
    option?: (option: Option, selected: boolean) => React.ReactNode;
    group?: (name: string) => React.ReactNode;
    filter?: React.ReactNode;
    empty?: React.ReactNode;
    noResults?: React.ReactNode;
    loader?: React.ReactNode;
    clearIcon?: React.ReactNode;
    dropdownIcon?: React.ReactNode;
    loadingIcon?: React.ReactNode;
    selected?: (option: Option) => React.ReactNode;
    filterIcon?: React.ReactNode;
  };
  header?: React.ReactNode;
  footer?: React.ReactNode;
  clearable?: boolean;
  clearLabel?: string;
  searchable?: boolean;
  searchPlaceholder?: string;
  emptyLabel?: string;
  loading?: boolean;
  loadingLabel?: string;
  virtualScroll?: boolean;
};
export type SelectProps = Fields & State<string> & { multiple?: false };
export type MultiSelectProps = Fields &
  State<readonly string[]> & {
    multiple: true;
    toggleAll?: boolean;
    toggleAllLabel?: string;
    removeLabel?: (option: Option) => string;
  };
function Mark({
  checked,
  mixed = false,
}: {
  checked: boolean;
  mixed?: boolean;
}) {
  return (
    <span
      aria-hidden="true"
      className={cx(
        'neu-select__option-checkbox',
        checked && 'neu-select__option-checkbox--checked',
        mixed && 'neu-select__option-checkbox--mixed',
      )}
    >
      <svg
        className="neu-select__option-checkbox-check"
        viewBox="0 0 12 10"
        fill="none"
      >
        <path
          className={cx(
            'neu-select__option-checkbox-mark',
            checked && 'neu-select__option-checkbox-mark--visible',
          )}
          d="M1 5L4.5 8.5L11 1"
        />
        <path
          className={cx(
            'neu-select__option-checkbox-mark',
            mixed && 'neu-select__option-checkbox-mark--visible',
          )}
          d="M2 5H10"
        />
      </svg>
    </span>
  );
}
function Chips({
  items,
  label,
  locked,
  onRemove,
  onOpen,
  removeLabel,
  expanded,
  panel,
}: {
  items: Option[];
  label: string;
  locked: boolean;
  onRemove: (item: Option) => void;
  onOpen: () => void;
  removeLabel?: MultiSelectProps['removeLabel'];
  expanded: boolean;
  panel: string;
}) {
  const wrap = useRef<HTMLSpanElement>(null),
    measures = useRef<HTMLSpanElement>(null);
  const [count, setCount] = useState(items.length);
  useLayoutEffect(() => {
    const el = wrap.current,
      box = measures.current;
    if (!el || !box) return;
    function measure() {
      if (!el || !box) return;
      const gap = parseFloat(getComputedStyle(el).columnGap) || 0;
      const children = Array.from(box.children),
        overflow = children.pop()?.getBoundingClientRect().width ?? 0;
      let space = el.clientWidth;
      for (const [i, child] of children.entries()) {
        space -= child.getBoundingClientRect().width;
        if (space < (i === children.length - 1 ? 0 : overflow + gap)) {
          setCount(i);
          return;
        }
        space -= gap;
      }
      setCount(children.length);
    }
    measure();
    if (typeof ResizeObserver === 'undefined') return;
    const observer = new ResizeObserver(measure);
    observer.observe(el);
    for (const child of box.children) observer.observe(child);
    return () => observer.disconnect();
  }, [items, locked]);
  return (
    <>
      <span
        ref={wrap}
        className="neu-select__chips"
        role="list"
        aria-label={label}
      >
        {items.slice(0, count).map((o) => (
          <span className="neu-select__chip" key={o.value} role="listitem">
            <span className="neu-select__chip-label">{o.label}</span>
            {!locked && !o.disabled && (
              <button
                type="button"
                className="neu-select__chip-remove"
                aria-label={removeLabel?.(o) ?? 'Remove ' + o.label}
                onClick={(e) => {
                  e.stopPropagation();
                  onRemove(o);
                }}
              >
                <svg
                  width="10"
                  height="10"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2.5"
                  strokeLinecap="round"
                  aria-hidden="true"
                >
                  <line x1="18" y1="6" x2="6" y2="18" />
                  <line x1="6" y1="6" x2="18" y2="18" />
                </svg>
              </button>
            )}
          </span>
        ))}
        {items.length > count && (
          <span role="listitem" className="neu-select__chip-overflow-item">
            <button
              type="button"
              className="neu-select__chip-overflow"
              aria-label={items
                .slice(count)
                .map((o) => o.label)
                .join(', ')}
              aria-haspopup="listbox"
              aria-expanded={expanded}
              aria-controls={expanded ? panel : undefined}
              disabled={locked}
              onClick={(e) => {
                e.stopPropagation();
                onOpen();
              }}
            >
              +{items.length - count}
            </button>
          </span>
        )}
      </span>
      <span
        ref={measures}
        className="neu-select__chip-measurements"
        aria-hidden="true"
      >
        {items.map((o) => (
          <span className="neu-select__chip-measure-item" key={o.value}>
            <span className="neu-select__chip-measure-label">{o.label}</span>
            {!locked && !o.disabled && (
              <span className="neu-select__chip-measure-remove">
                <svg
                  width="10"
                  height="10"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2.5"
                  strokeLinecap="round"
                  aria-hidden="true"
                >
                  <line x1="18" y1="6" x2="6" y2="18" />
                  <line x1="6" y1="6" x2="18" y2="18" />
                </svg>
              </span>
            )}
          </span>
        ))}
        <span className="neu-select__chip-measure-overflow">
          +{items.length}
        </span>
      </span>
    </>
  );
}
export function Select(props: SelectProps | MultiSelectProps) {
  const {
    label,
    options,
    staticLabel,
    placeholder,
    name,
    id,
    disabled,
    required,
    readOnly,
    hint,
    error,
    className,
    searchable,
    searchPlaceholder = 'Search',
    emptyLabel = 'No options',
    loading,
    loadingLabel = 'Loading…',
    clearable,
    clearLabel = 'Clear',
    header,
    footer,
    fluid,
    size,
    variant,
    virtualScroll,
    multiple,
  } = props;
  const uid = useId(),
    field = id ?? uid,
    panel = uid + '-panel',
    control = useRef<HTMLDivElement>(null),
    search = useRef<HTMLInputElement>(null);
  const single = props.multiple ? undefined : props.value;
  const controlled = useMemo(
    () => (single === undefined ? undefined : single ? [single] : []),
    [single],
  );
  const [values, set] = useValue<readonly string[]>(
    props.multiple
      ? props
      : {
          value: controlled,
          defaultValue: props.defaultValue ? [props.defaultValue] : [],
          onValueChange: (arr) => props.onValueChange?.(arr[0] ?? ''),
        },
    [],
  );
  const [shown, show] = useValue<boolean>(
      {
        value: props.open,
        defaultValue: props.defaultOpen,
        onValueChange: props.onOpenChange,
      },
      false,
    ),
    [active, move] = useState(-1),
    [above, flip] = useState(false),
    [query, filter] = useValue<string>(
      {
        value: props.filterValue,
        defaultValue: props.defaultFilterValue,
        onValueChange: props.onFilterChange,
      },
      '',
    );
  const autoOptionFocus = props.autoOptionFocus ?? true;
  useEffect(() => {
    if (props.autoFocus && !disabled) control.current?.focus();
  }, [props.autoFocus, disabled]);
  const selected = useMemo(() => new Set(values), [values]),
    items = useMemo(
      () => options.filter((o) => selected.has(o.value)),
      [options, selected],
    ),
    locked = !!(disabled || readOnly),
    invalid =
      !!props['aria-invalid'] || !!error || !!(required && !values.length),
    open = shown && !locked;
  const term = searchable ? query.trim().toLocaleLowerCase() : '';

  const { entries, enabled, scoped, grouped } = useMemo(() => {
    const entries = loading
      ? []
      : term
        ? options.filter((o) => o.label.toLocaleLowerCase().includes(term))
        : options;
    const enabled: number[] = [],
      scoped: string[] = [];
    let grouped = false;
    entries.forEach((o, i) => {
      if (o.group) grouped = true;
      if (!o.disabled) {
        enabled.push(i);
        scoped.push(o.value);
      }
    });
    return { entries, enabled, scoped, grouped };
  }, [options, term, loading]);
  const index =
    entries[active] && !entries[active].disabled
      ? active
      : autoOptionFocus
        ? (enabled[0] ?? -1)
        : -1;
  const [all, mixed] = useMemo(() => {
    let count = 0;
    for (const value of scoped) if (selected.has(value)) count++;
    return [
      count > 0 && count === scoped.length,
      count > 0 && count < scoped.length,
    ];
  }, [scoped, selected]);
  const virtual = !!virtualScroll && !grouped,
    win = useOptionWindow<HTMLDivElement>(
      open && virtual,
      open ? entries.length : 0,
      index,
      props.virtualScrollVisibleItems,
      props.virtualScrollItemSize,
      props.virtualScrollBuffer,
    );
  const buffer = useRef({ text: '', time: 0 });
  function close(focus = false) {
    show(false);
    if (props.resetFilterOnHide !== false) filter('');
    if (focus) control.current?.focus();
  }
  function start(last = false) {
    if (locked) return;
    const bounds = control.current?.getBoundingClientRect();
    flip(
      !!bounds &&
        window.innerHeight - bounds.bottom < 240 &&
        bounds.top > window.innerHeight - bounds.bottom,
    );
    const current = entries.findIndex(
      (o) => selected.has(o.value) && !o.disabled,
    );
    move(
      current >= 0
        ? current
        : !autoOptionFocus
          ? -1
          : ((last ? enabled.at(-1) : enabled[0]) ?? -1),
    );
    show(true);
  }
  function focusOption(i: number) {
    move(i);
    const option = entries[i];
    if (
      props.selectOnFocus &&
      !multiple &&
      option &&
      !option.disabled &&
      !selected.has(option.value)
    )
      set([option.value]);
  }
  function choose(o?: Option) {
    if (!o || o.disabled || locked) return;
    if (multiple) {
      set(
        selected.has(o.value)
          ? values.filter((v) => v !== o.value)
          : [...values, o.value],
      );
      return;
    }
    set([o.value]);
    close(true);
  }
  useEffect(() => {
    if (open && searchable && props.autoFocusFilter !== false)
      search.current?.focus({ preventScroll: true });
  }, [open, searchable, props.autoFocusFilter]);
  useEffect(() => {
    if (open && !virtual)
      document
        .getElementById(panel + '-' + index)
        ?.scrollIntoView({ block: 'nearest' });
  }, [open, index, panel, virtual, term]);
  useEffect(() => {
    if (locked || !searchable) filter('');
    if (locked) show(false);
  }, [locked, searchable]);
  function keys(e: React.KeyboardEvent) {
    if (
      e.altKey ||
      e.ctrlKey ||
      e.metaKey ||
      e.nativeEvent.isComposing ||
      locked
    )
      return;
    const searching = e.target === search.current;
    if (e.key === 'Escape' && open) {
      e.stopPropagation();
      e.preventDefault();
      close(true);
      return;
    }
    if (!searching && e.target !== control.current) return;
    if (searching && !['ArrowDown', 'ArrowUp', 'Enter'].includes(e.key)) return;
    const n = enabled.length;
    switch (e.key) {
      case 'Backspace':
        if (!multiple || open) return;
        choose(items.filter((o) => !o.disabled).at(-1));
        break;
      case 'Enter':
      case ' ':
        if (open) choose(entries[index]);
        else start();
        break;
      case 'ArrowDown':
      case 'ArrowUp':
        if (!open) start(e.key === 'ArrowUp');
        else if (n)
          focusOption(
            enabled[
              ((index < 0 && e.key === 'ArrowUp' ? 0 : enabled.indexOf(index)) +
                (e.key === 'ArrowDown' ? 1 : -1) +
                n) %
                n
            ]!,
          );
        break;
      case 'Home':
      case 'End':
        if (!open) start();
        focusOption((e.key === 'Home' ? enabled[0] : enabled.at(-1)) ?? -1);
        break;
      default: {
        if (e.key.length !== 1 || !n) return;
        if (searchable) {
          if (!open) start();
          filter(e.key);
          move(-1);
          break;
        }
        const text =
          (e.timeStamp - buffer.current.time < 550 ? buffer.current.text : '') +
          e.key.toLocaleLowerCase();
        buffer.current = { text, time: e.timeStamp };
        const match = enabled.find((i) =>
          entries[i]!.label.toLocaleLowerCase().startsWith(text),
        );
        if (match !== undefined) {
          if (!open) start();
          move(match);
        }
      }
    }
    e.preventDefault();
  }
  const descendant = open && index >= 0 ? panel + '-' + index : undefined;
  return (
    <>
      {staticLabel && (
        <label
          id={uid + '-label'}
          className="neu-select__static-label"
          onClick={() => control.current?.focus()}
        >
          {label}
        </label>
      )}
      <div
        className={cx(
          'neu-select',
          open && 'neu-select--open',
          open && above && 'neu-select--open-above',
          disabled && 'neu-select--disabled',
          readOnly && 'neu-select--readonly',
          invalid && 'neu-select--error neu-select--invalid',
          values.length > 0 && 'neu-select--filled neu-select--has-value',
          staticLabel && 'neu-select--no-float',
          !!placeholder && !values.length && 'neu-select--has-placeholder',
          fluid && 'neu-select--fluid',
          variant === 'solid' && 'neu-select--solid',
          size && size !== 'md' && 'neu-select--' + size,
          className,
        )}
        onBlur={(e) => {
          if (!e.currentTarget.contains(e.relatedTarget)) close();
        }}
        onKeyDown={keys}
      >
        <div
          id={field}
          ref={control}
          role="combobox"
          aria-label={props['aria-label'] || label}
          aria-labelledby={
            props['aria-labelledby'] ||
            (staticLabel && !props['aria-label'] ? uid + '-label' : undefined)
          }
          aria-haspopup="listbox"
          aria-required={required}
          aria-invalid={invalid}
          aria-disabled={disabled}
          aria-readonly={readOnly}
          aria-expanded={open}
          aria-controls={open ? panel : undefined}
          aria-describedby={
            [
              props['aria-describedby'],
              error ? field + '-error' : hint ? field + '-hint' : undefined,
            ]
              .filter(Boolean)
              .join(' ') || undefined
          }
          aria-activedescendant={descendant}
          className="neu-select__trigger"
          tabIndex={disabled ? -1 : (props.tabIndex ?? 0)}
          onClick={() => (open ? close(true) : start())}
        >
          {!staticLabel && <span className="neu-select__label">{label}</span>}
          <span className="neu-select__value">
            {multiple && items.length > 0 && props.showChips === false ? (
              items.map((o) => o.label).join(', ')
            ) : multiple && items.length > 0 ? (
              <Chips
                label={label}
                items={items}
                locked={locked}
                removeLabel={props.removeLabel}
                onRemove={(o) => {
                  choose(o);
                  control.current?.focus();
                }}
                onOpen={() => {
                  control.current?.focus();
                  start();
                }}
                expanded={open}
                panel={panel}
              />
            ) : (
              ((items[0] && props.slots?.selected?.(items[0])) ??
              items[0]?.label ??
              (placeholder && (
                <span className="neu-select__placeholder">{placeholder}</span>
              )))
            )}
          </span>
          {clearable && !locked && values.length > 0 && (
            <button
              type="button"
              className="neu-select__clear"
              aria-label={
                multiple ? (props.clearAllLabel ?? clearLabel) : clearLabel
              }
              onClick={(e) => {
                e.stopPropagation();
                set([]);
                close(true);
              }}
            >
              <span aria-hidden="true">{props.slots?.clearIcon ?? '×'}</span>
            </button>
          )}
          {loading && props.slots?.loadingIcon ? (
            <span aria-hidden="true">{props.slots.loadingIcon}</span>
          ) : props.slots?.dropdownIcon ? (
            <span aria-hidden="true">{props.slots.dropdownIcon}</span>
          ) : (
            <svg
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
              className="neu-select__chevron"
            >
              <polyline points="6 9 12 15 18 9" />
            </svg>
          )}
        </div>
        {open && (
          <div
            className={cx(
              'neu-select__panel',
              above && 'neu-select__panel--above',
              virtual && 'neu-select__panel--virtual',
            )}
            style={{
              position: 'absolute',
              insetInlineStart: 0,
              ...(above ? { bottom: '100%' } : { top: '100%' }),
            }}
            onMouseDown={(e) => {
              // An ancestor outside the panel (e.g. main[tabindex="-1"])
              // must not take focus and close the list before the click.
              const interactive = (e.target as Element).closest(
                'button,input,textarea,select,a,[tabindex]',
              );
              if (!e.currentTarget.contains(interactive)) e.preventDefault();
            }}
          >
            {header && <div className="neu-select__header">{header}</div>}
            {searchable && (
              <div className="neu-select__search">
                {props.slots?.filter}
                {props.slots?.filterIcon && (
                  <span aria-hidden="true">{props.slots.filterIcon}</span>
                )}
                <input
                  ref={search}
                  className="neu-select__search-input"
                  placeholder={searchPlaceholder}
                  role="combobox"
                  aria-expanded="true"
                  aria-controls={panel}
                  aria-activedescendant={descendant}
                  aria-label={props.filterLabel || searchPlaceholder}
                  autoComplete={props.autoComplete}
                  value={query}
                  onChange={(e) => {
                    filter(e.target.value);
                    move(-1);
                  }}
                />
              </div>
            )}
            {multiple && props.toggleAll && (
              <label
                className={cx(
                  'neu-select__toggle-all',
                  'neu-select__option',
                  all && 'neu-select__option--selected',
                  !scoped.length && 'neu-select__toggle-all--disabled',
                )}
              >
                <input
                  className="neu-select__toggle-all-input"
                  type="checkbox"
                  ref={(el) => {
                    if (el) el.indeterminate = mixed;
                  }}
                  checked={all}
                  disabled={!scoped.length}
                  onChange={() => {
                    const next = new Set(values);
                    for (const v of scoped)
                      if (all) next.delete(v);
                      else next.add(v);
                    set([...next]);
                  }}
                />
                <Mark checked={all} mixed={mixed} />
                {props.toggleAllLabel ?? 'Select all'}
              </label>
            )}
            <div
              {...win.viewport}
              style={
                props.scrollHeight && !virtual
                  ? { maxHeight: props.scrollHeight }
                  : win.viewport.style
              }
              onScroll={(e) => {
                win.viewport.onScroll?.();
                const target = e.currentTarget;
                if (
                  !loading &&
                  target.scrollTop + target.clientHeight >=
                    target.scrollHeight - 1 &&
                  entries.length + (props.dataFirst ?? 0) <
                    (props.totalItems ?? 0)
                )
                  props.onLoadMore?.();
              }}
              role="listbox"
              aria-multiselectable={multiple || undefined}
              aria-label={label}
              id={panel}
              aria-busy={loading}
              className={cx(
                'neu-select__list',
                virtual && 'neu-select__viewport',
              )}
            >
              {win.top > 0 && (
                <div
                  className="neu-select__spacer"
                  style={{ height: win.top }}
                />
              )}
              {win.rows.map((i) => {
                const o = entries[i]!,
                  checked = selected.has(o.value);
                return (
                  <Fragment key={o.value}>
                    {o.group && o.group !== entries[i - 1]?.group && (
                      <div role="presentation" className="neu-select__group">
                        {props.slots?.group?.(o.group) ?? o.group}
                      </div>
                    )}
                    <div
                      style={win.style(i)}
                      id={panel + '-' + i}
                      role="option"
                      aria-disabled={o.disabled}
                      aria-selected={checked}
                      aria-posinset={i + 1 + (props.dataFirst ?? 0)}
                      aria-setsize={Math.max(
                        props.totalItems ?? 0,
                        (props.dataFirst ?? 0) + entries.length,
                      )}
                      className={cx(
                        'neu-select__option',
                        index === i && 'neu-select__option--active',
                        checked && 'neu-select__option--selected',
                        o.disabled && 'neu-select__option--disabled',
                      )}
                      onMouseMove={() => {
                        if (
                          !o.disabled &&
                          props.focusOnHover !== false &&
                          index !== i
                        )
                          focusOption(i);
                      }}
                      onClick={() => choose(o)}
                    >
                      {multiple && <Mark checked={checked} />}
                      {props.slots?.option?.(o, checked) ?? o.label}
                      {!multiple && props.checkmark !== false && checked && (
                        <svg
                          aria-hidden="true"
                          className="neu-select__check"
                          viewBox="0 0 24 24"
                          fill="none"
                          stroke="currentColor"
                          strokeWidth="2.5"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                        >
                          <polyline points="20 6 9 17 4 12" />
                        </svg>
                      )}
                    </div>
                  </Fragment>
                );
              })}
              {win.bottom > 0 && (
                <div
                  className="neu-select__spacer"
                  style={{ height: win.bottom }}
                />
              )}
              {loading && virtual && (
                <div className="neu-select__loader" role="presentation">
                  {props.slots?.loader ?? loadingLabel}
                </div>
              )}
            </div>
            {!entries.length && !(loading && virtual) && (
              <div className="neu-select__empty" role="status">
                {loading
                  ? (props.slots?.loader ?? loadingLabel)
                  : term
                    ? (props.slots?.noResults ??
                      props.noResultsLabel ??
                      emptyLabel)
                    : (props.slots?.empty ?? emptyLabel)}
              </div>
            )}
            {footer && <div className="neu-select__footer">{footer}</div>}
          </div>
        )}
        <div
          className="neu-select__sr-status"
          aria-live="polite"
          aria-atomic="true"
        >
          {open
            ? loading
              ? loadingLabel
              : entries.length + ' · ' + label
            : items.map((o) => o.label).join(', ')}
        </div>
      </div>
      {name &&
        (multiple ? values : [values[0] ?? '']).map((value) => (
          <input
            key={value}
            className="neu-select__native"
            type="hidden"
            name={name}
            disabled={disabled}
            value={value}
          />
        ))}
      {error ? (
        <p className="neu-select__error" role="alert" id={field + '-error'}>
          {error}
        </p>
      ) : (
        hint && (
          <p className="neu-select__hint" id={field + '-hint'}>
            {hint}
          </p>
        )
      )}
    </>
  );
}
