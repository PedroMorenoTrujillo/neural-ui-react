'use client';
import { useMemo } from 'react';
import { useOptionWindow } from './option-window.js';
import { Fragment, useId, useState, useRef, useEffect } from 'react';
import { useValue } from './use-value.js';
import { cx, type State } from './shared.js';

export type AutocompleteProps = State<string> &
  Omit<
    React.ComponentPropsWithRef<'input'>,
    | 'value'
    | 'defaultValue'
    | 'type'
    | 'list'
    | 'children'
    | 'onSelect'
    | 'size'
  > & {
    suggestions: readonly string[];
    groupBy?: (item: string) => string;
    loading?: boolean;
    loadingLabel?: string;
    label: string;
    emptyLabel?: string;
    clearable?: boolean;
    clearLabel?: string;
    staticLabel?: boolean;
    dropdown?: boolean;
    virtualScroll?: boolean;
    slots?: {
      clearIcon?: React.ReactNode;
      dropdownIcon?: React.ReactNode;
      loadingIcon?: React.ReactNode;
      group?: (name: string) => React.ReactNode;
      option?: (item: string) => React.ReactNode;
      loader?: React.ReactNode;
      empty?: React.ReactNode;
    };
    header?: React.ReactNode;
    footer?: React.ReactNode;
    dropdownLabel?: string;
    hint?: string;
    error?: string;
    size?: 'sm' | 'md' | 'lg';
    variant?: 'outline' | 'solid';
    fluid?: boolean;
    type?: 'text' | 'search' | 'email' | 'tel' | 'url';
    inputSize?: number;
    delay?: number;
    minQueryLength?: number;
    autoHighlight?: boolean;
    autoOptionFocus?: boolean;
    completeOnFocus?: boolean;
    dropdownMode?: 'blank' | 'current';
    focusOnHover?: boolean;
    selectOnFocus?: boolean;
    showEmptyMessage?: boolean;
    allowFreeText?: boolean;
    searchMessage?: string;
    selectionMessage?: string;
    emptySelectionMessage?: string;
    listLabel?: string;
    dataFirst?: number;
    totalItems?: number;
    virtualScrollItemSize?: number;
    virtualScrollVisibleItems?: number;
    virtualScrollBuffer?: number;
    scrollHeight?: string;
    onLoadMore?: () => void;
    onSelect?: (suggestion: string) => void;
  };
export function Autocomplete({
  suggestions,
  groupBy,
  loading = false,
  loadingLabel = 'Loading',
  label,
  emptyLabel = 'No matches',
  dropdownLabel = 'Suggestions',
  clearLabel = 'Clear',
  clearable = false,
  dropdown = true,
  staticLabel = false,
  virtualScroll = false,
  slots,
  header,
  footer,
  hint,
  error,
  value,
  defaultValue,
  onValueChange,
  size,
  variant,
  fluid,
  type,
  inputSize,
  delay,
  minQueryLength,
  autoHighlight,
  autoOptionFocus,
  completeOnFocus,
  dropdownMode,
  focusOnHover,
  selectOnFocus,
  showEmptyMessage,
  allowFreeText,
  searchMessage,
  selectionMessage,
  emptySelectionMessage,
  listLabel,
  dataFirst,
  totalItems,
  virtualScrollItemSize,
  virtualScrollVisibleItems,
  virtualScrollBuffer,
  scrollHeight,
  onLoadMore,
  onSelect,
  disabled,
  readOnly,
  id,
  onChange,
  onKeyDown,
  onFocus,
  onBlur,
  className,
  ...input
}: AutocompleteProps) {
  const uid = useId(),
    field = id ?? uid,
    panel = uid + '-list';
  const [text, set] = useValue({ value, defaultValue, onValueChange }, '');
  const [focus, mark] = useState(false),
    [shown, show] = useState(false),
    [all, unfilter] = useState(false),
    [cursor, move] = useState(-1);
  const composing = useRef(false);
  const [delayed, setDelayed] = useState(text);
  useEffect(() => {
    if (!delay) return;
    const timer = setTimeout(() => setDelayed(text), delay);
    return () => clearTimeout(timer);
  }, [text, delay]);
  const ready = !delay || text === delayed;
  const term = all ? '' : (delay ? delayed : text).trim().toLocaleLowerCase();
  const matches = useMemo(
    () =>
      loading
        ? []
        : !term
          ? suggestions
          : suggestions.filter((x) => x.toLocaleLowerCase().includes(term)),
    [suggestions, term, loading],
  );
  const open =
    focus &&
    shown &&
    !disabled &&
    !readOnly &&
    (all || (ready && term.length >= (minQueryLength ?? 0))) &&
    (!!loading || !!matches.length || showEmptyMessage !== false);
  function focusOption(i: number) {
    move(i);
    if (selectOnFocus && matches[i] !== undefined && matches[i] !== text) {
      unfilter(true);
      set(matches[i]!);
    }
  }
  const windowed = useOptionWindow<HTMLUListElement>(
    open && virtualScroll && !groupBy,
    matches.length,
    cursor,
    virtualScrollVisibleItems,
    virtualScrollItemSize,
    virtualScrollBuffer,
  );
  const active =
    open && cursor >= 0 && cursor < matches.length
      ? panel + '-' + cursor
      : undefined;
  useEffect(() => {
    if (active)
      document.getElementById(active)?.scrollIntoView({ block: 'nearest' });
  }, [active]);
  function choose(option: string) {
    set(option);
    show(false);
    onSelect?.(option);
  }
  return (
    <div
      className={cx(
        'neu-autocomplete',
        fluid && 'neu-autocomplete--fluid',
        size && 'neu-autocomplete--' + size,
        variant === 'solid' && 'neu-autocomplete--solid',
        !staticLabel && 'neu-autocomplete--floating',
        focus && 'neu-autocomplete--focused',
        !!text && 'neu-autocomplete--has-value',
        open && 'neu-autocomplete--open',
        disabled && 'neu-autocomplete--disabled',
        readOnly && 'neu-autocomplete--readonly',
      )}
    >
      {staticLabel && (
        <label className="neu-autocomplete__label" htmlFor={field}>
          {label}
        </label>
      )}
      <div
        className={cx(
          'neu-autocomplete__input-wrap',
          focus && 'neu-autocomplete__input-wrap--focused',
          !!text && 'neu-autocomplete__input-wrap--has-value',
        )}
      >
        <input
          {...input}
          type={type ?? 'text'}
          size={inputSize}
          autoComplete={input.autoComplete ?? 'off'}
          role="combobox"
          aria-autocomplete="list"
          aria-expanded={open}
          aria-controls={open ? panel : undefined}
          aria-activedescendant={active}
          aria-invalid={!!error || input['aria-invalid']}
          aria-describedby={
            [input['aria-describedby'], (hint || error) && uid + '-help']
              .filter(Boolean)
              .join(' ') || undefined
          }
          className={cx('neu-autocomplete__input', className)}
          id={field}
          disabled={disabled}
          readOnly={readOnly}
          value={text}
          onFocus={(e) => {
            mark(true);
            if (completeOnFocus) {
              unfilter(false);
              show(true);
              move(autoOptionFocus ? 0 : -1);
            }
            onFocus?.(e);
          }}
          onBlur={(e) => {
            if (
              allowFreeText === false &&
              text &&
              !suggestions.includes(text) &&
              !readOnly &&
              !disabled
            )
              set('');
            mark(false);
            show(false);
            onBlur?.(e);
          }}
          onCompositionStart={(e) => {
            composing.current = true;
            show(false);
            input.onCompositionStart?.(e);
          }}
          onCompositionEnd={(e) => {
            composing.current = false;
            show(true);
            input.onCompositionEnd?.(e);
          }}
          onChange={(e) => {
            onChange?.(e);
            if (!e.defaultPrevented) {
              set(e.currentTarget.value);
              unfilter(false);
              move(autoHighlight || autoOptionFocus ? 0 : -1);
              show(!composing.current);
            }
          }}
          onKeyDown={(e) => {
            onKeyDown?.(e);
            if (e.defaultPrevented || e.nativeEvent.isComposing || readOnly)
              return;
            const n = matches.length;
            if (e.key === 'Escape' && open) {
              e.preventDefault();
              e.stopPropagation();
              show(false);
            } else if (['ArrowDown', 'ArrowUp'].includes(e.key)) {
              e.preventDefault();
              show(true);
              if (n && ready)
                focusOption(
                  !open || cursor < 0
                    ? e.key === 'ArrowDown'
                      ? 0
                      : n - 1
                    : (cursor + n + (e.key === 'ArrowDown' ? 1 : -1)) % n,
                );
            } else if (e.key === 'Enter' && active) {
              e.preventDefault();
              choose(matches[cursor]!);
            }
          }}
        />
        {!staticLabel && (
          <label htmlFor={field} className="neu-autocomplete__floating-label">
            {label}
          </label>
        )}
        {loading && (
          <span className="neu-autocomplete__loading-icon" aria-hidden="true">
            {slots?.loadingIcon ?? (
              <span className="neu-autocomplete__spinner" />
            )}
          </span>
        )}
        {clearable && !loading && text && !disabled && !readOnly && (
          <button
            type="button"
            className="neu-autocomplete__clear"
            aria-label={clearLabel}
            tabIndex={-1}
            onMouseDown={(e) => e.preventDefault()}
            onClick={() => {
              set('');
              move(-1);
              show(false);
              document.getElementById(field)?.focus();
            }}
          >
            <span aria-hidden="true">{slots?.clearIcon ?? '×'}</span>
          </button>
        )}
        {dropdown && (
          <button
            type="button"
            className="neu-autocomplete__dropdown"
            tabIndex={-1}
            aria-label={dropdownLabel}
            disabled={disabled || readOnly}
            aria-expanded={open}
            aria-controls={open ? panel : undefined}
            onMouseDown={(e) => e.preventDefault()}
            onClick={() => {
              document.getElementById(field)?.focus();
              move(autoOptionFocus ? 0 : -1);
              unfilter(dropdownMode !== 'current');
              show(!open);
            }}
          >
            {slots?.dropdownIcon ? (
              <span aria-hidden="true">{slots.dropdownIcon}</span>
            ) : (
              <svg
                className="neu-autocomplete__chevron"
                aria-hidden="true"
                focusable="false"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <polyline points="6 9 12 15 18 9" />
              </svg>
            )}
          </button>
        )}
      </div>
      <div
        className="neu-autocomplete__sr-status"
        aria-live="polite"
        aria-atomic="true"
      >
        {open
          ? loading
            ? loadingLabel
            : matches.length
              ? searchMessage
                ? searchMessage.replace('{0}', String(matches.length))
                : dropdownLabel + ' ' + matches.length
              : emptyLabel
          : suggestions.includes(text)
            ? selectionMessage?.replace('{0}', '1')
            : !text
              ? emptySelectionMessage
              : ''}
      </div>
      {open && (
        <div
          className="neu-autocomplete__panel"
          style={{
            position: 'absolute',
            insetInline: 0,
            zIndex: 'var(--neu-z-dropdown,200)',
          }}
          onMouseDown={(e) => e.preventDefault()}
        >
          {header != null && (
            <div className="neu-autocomplete__header">{header}</div>
          )}
          <ul
            className="neu-autocomplete__list"
            {...windowed.viewport}
            style={
              windowed.viewport.style ??
              (scrollHeight ? { maxHeight: scrollHeight } : undefined)
            }
            onScroll={(e) => {
              windowed.viewport.onScroll?.();
              const target = e.currentTarget;
              if (
                !loading &&
                target.scrollTop + target.clientHeight >=
                  target.scrollHeight - 1 &&
                suggestions.length + (dataFirst ?? 0) < (totalItems ?? 0)
              )
                onLoadMore?.();
            }}
            aria-busy={loading || undefined}
            role="listbox"
            aria-label={listLabel || dropdownLabel}
            id={panel}
          >
            {windowed.top > 0 && (
              <li
                role="presentation"
                className="neu-autocomplete__spacer"
                aria-hidden="true"
                style={{ height: windowed.top }}
              />
            )}
            {windowed.rows.map((i) => {
              const x = matches[i]!;
              return (
                <Fragment key={i}>
                  {groupBy &&
                    (i === 0 || groupBy(x) !== groupBy(matches[i - 1]!)) && (
                      <li
                        className="neu-autocomplete__group"
                        role="presentation"
                      >
                        {slots?.group?.(groupBy(x)) ?? groupBy(x)}
                      </li>
                    )}
                  <li
                    role="option"
                    style={windowed.style(i)}
                    aria-setsize={Math.max(
                      totalItems ?? 0,
                      matches.length + (dataFirst ?? 0),
                    )}
                    aria-posinset={i + 1 + (dataFirst ?? 0)}
                    id={panel + '-' + i}
                    aria-selected={cursor === i}
                    className={cx(
                      'neu-autocomplete__option',
                      cursor === i && 'neu-autocomplete__option--active',
                    )}
                    onMouseMove={() => {
                      if (focusOnHover !== false && cursor !== i)
                        focusOption(i);
                    }}
                    onClick={() => choose(x)}
                  >
                    {slots?.option?.(x) ?? x}
                  </li>
                </Fragment>
              );
            })}
            {windowed.bottom > 0 && (
              <li
                role="presentation"
                className="neu-autocomplete__spacer"
                aria-hidden="true"
                style={{ height: windowed.bottom }}
              />
            )}
            {loading ? (
              <li className="neu-autocomplete__loader" role="presentation">
                {slots?.loader ?? loadingLabel}
              </li>
            ) : (
              !matches.length && (
                <li
                  role="option"
                  aria-disabled="true"
                  className="neu-autocomplete__empty"
                >
                  {slots?.empty ?? emptyLabel}
                </li>
              )
            )}
          </ul>
          {footer != null && (
            <div className="neu-autocomplete__footer">{footer}</div>
          )}
        </div>
      )}
      {(error || hint) && (
        <small
          id={uid + '-help'}
          className={
            error ? 'neu-autocomplete__error' : 'neu-autocomplete__hint'
          }
          role={error ? 'alert' : undefined}
        >
          {error || hint}
        </small>
      )}
    </div>
  );
}
