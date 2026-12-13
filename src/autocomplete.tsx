'use client';
import { useId, useState, useRef, useEffect } from 'react';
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
    label: string;
    emptyLabel?: string;
    dropdownLabel?: string;
    hint?: string;
    error?: string;
    onSelect?: (suggestion: string) => void;
  };
export function Autocomplete({
  suggestions,
  label,
  emptyLabel = 'No matches',
  dropdownLabel = 'Suggestions',
  hint,
  error,
  value,
  defaultValue,
  onValueChange,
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
  const matches = suggestions.filter(
    (x) =>
      all || x.toLocaleLowerCase().includes(text.trim().toLocaleLowerCase()),
  );
  const open = focus && shown && !disabled && !readOnly;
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
        'neu-autocomplete neu-autocomplete--floating',
        focus && 'neu-autocomplete--focused',
        !!text && 'neu-autocomplete--has-value',
        open && 'neu-autocomplete--open',
        disabled && 'neu-autocomplete--disabled',
        readOnly && 'neu-autocomplete--readonly',
      )}
    >
      <div className="neu-autocomplete__input-wrap">
        <input
          {...input}
          type="text"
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
            onFocus?.(e);
          }}
          onBlur={(e) => {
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
              move(-1);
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
              if (n)
                move(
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
        <label htmlFor={field} className="neu-autocomplete__floating-label">
          {label}
        </label>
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
            move(-1);
            unfilter(true);
            show(!open);
          }}
        >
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
        </button>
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
          <ul
            className="neu-autocomplete__list"
            role="listbox"
            aria-label={dropdownLabel}
            id={panel}
          >
            {matches.map((x, i) => (
              <li
                role="option"
                key={i}
                id={panel + '-' + i}
                aria-selected={cursor === i}
                className={cx(
                  'neu-autocomplete__option',
                  cursor === i && 'neu-autocomplete__option--active',
                )}
                onMouseMove={() => move(i)}
                onClick={() => choose(x)}
              >
                {x}
              </li>
            ))}
            {!matches.length && (
              <li
                role="option"
                aria-disabled="true"
                className="neu-autocomplete__empty"
              >
                {emptyLabel}
              </li>
            )}
          </ul>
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
