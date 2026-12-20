'use client';
import { Icon } from './icons.js';
import { useEffect, Fragment, useId, useState, useRef } from 'react';
import { useValue } from './use-value.js';
import { cx, type State } from './shared.js';
export type InputTagsProps = State<readonly string[]> & {
  label: string;
  inputId?: string;
  name?: string;
  autoComplete?: string;
  autoFocus?: boolean;
  tabIndex?: number;
  ariaLabel?: string;
  describedBy?: string;
  labelledBy?: string;
  ariaRequired?: boolean;
  required?: boolean;
  invalid?: boolean;
  allowDuplicates?: boolean;
  addOnBlur?: boolean;
  autoOptionFocus?: boolean;
  completeOnFocus?: boolean;
  focusOnHover?: boolean;
  loading?: boolean;
  minLength?: number;
  maxLength?: number;
  minQueryLength?: number;
  delay?: number;
  scrollHeight?: string;
  title?: string;
  variant?: 'outline' | 'solid';
  fluid?: boolean;
  size?: 'sm' | 'md' | 'lg';
  placeholder?: string;
  removeLabel?: string;
  suggestions?: readonly string[];
  groupBy?: (item: string) => string;
  hint?: string;
  emptyLabel?: string;
  slots?: {
    header?: React.ReactNode;
    footer?: React.ReactNode;
    item?: (item: string) => React.ReactNode;
    option?: (item: string) => React.ReactNode;
    group?: (name: string) => React.ReactNode;
    removeIcon?: React.ReactNode;
  };
  disabled?: boolean;
  readOnly?: boolean;
  maxTags?: number;
  onPasteResult?: (result: { added: string[]; skipped: string[] }) => void;
};
export function InputTags({
  label,
  inputId,
  name,
  autoComplete = 'off',
  autoFocus,
  tabIndex,
  ariaLabel,
  describedBy,
  labelledBy,
  ariaRequired,
  required,
  invalid,
  allowDuplicates,
  addOnBlur,
  autoOptionFocus,
  completeOnFocus,
  focusOnHover = true,
  loading,
  minLength = 1,
  maxLength,
  minQueryLength = 1,
  delay = 0,
  scrollHeight = '200px',
  title,
  variant = 'outline',
  fluid = true,
  size = 'md',
  placeholder,
  removeLabel = 'Remove',
  slots,
  suggestions = [],
  groupBy,
  hint,
  emptyLabel = 'No results',
  disabled = false,
  readOnly = false,
  maxTags = Infinity,
  onPasteResult,
  ...state
}: InputTagsProps) {
  const [items, set] = useValue<readonly string[]>(state, []);
  const needsTag = required && !items.length;
  const [text, edit] = useState(''),
    [dismiss, hide] = useState(false),
    [cursor, highlight] = useState(-1);
  const uid = useId(),
    id = inputId || uid,
    input = useRef<HTMLInputElement>(null),
    fixed = disabled || readOnly;
  const [settled, settle] = useState(''),
    [focused, focus] = useState(false);
  useEffect(() => {
    if (!delay) return;
    const timer = setTimeout(() => settle(text), delay);
    return () => clearTimeout(timer);
  }, [text, delay]);
  const ready =
    (!delay || settled === text) &&
    focused &&
    ((completeOnFocus && !text) || text.trim().length >= minQueryLength);
  const matches =
    fixed || loading || dismiss || !ready || items.length >= maxTags
      ? []
      : suggestions.filter(
          (s) =>
            (allowDuplicates || !items.includes(s)) &&
            s.toLowerCase().startsWith(text.trim().toLowerCase()),
        );
  const visible =
    !fixed &&
    !dismiss &&
    ready &&
    items.length < maxTags &&
    suggestions.length > 0;
  const active =
    cursor >= 0 && cursor < matches.length
      ? cursor
      : autoOptionFocus && matches.length
        ? 0
        : -1;
  useEffect(() => {
    if (visible && active >= 0)
      document
        .getElementById(id + '-choice-' + active)
        ?.scrollIntoView({ block: 'nearest' });
  }, [visible, active, id]);
  function remove(i: number) {
    if (fixed) return;
    set(items.filter((_, index) => index !== i));
    input.current?.focus();
  }
  function add(values: string[], paste = false, refocus = true) {
    if (fixed) return;
    const added: string[] = [],
      skipped: string[] = [];
    for (const raw of values) {
      const item = raw.trim();
      if (!item) continue;
      if (
        items.length + added.length >= maxTags ||
        item.length < minLength ||
        (maxLength !== undefined && item.length > maxLength) ||
        (!allowDuplicates && (items.includes(item) || added.includes(item)))
      )
        skipped.push(item);
      else added.push(item);
    }
    if (added.length) set([...items, ...added]);
    if (paste) onPasteResult?.({ added, skipped });
    edit('');
    highlight(-1);
    hide(true);
    if (refocus) input.current?.focus();
  }
  return (
    <div
      className={cx(
        'neu-input-tags',
        fluid && 'neu-input-tags--fluid',
        'neu-input-tags--' + variant,
        'neu-input-tags--size-' + size,
        invalid && 'neu-input-tags--invalid',
        disabled && 'neu-input-tags--disabled',
      )}
      onBlur={(e) => {
        if (!e.currentTarget.contains(e.relatedTarget)) {
          if (addOnBlur && text.trim()) add([text], false, false);
          focus(false);
          hide(true);
          highlight(-1);
        }
      }}
    >
      {name &&
        items.map((value, i) => (
          <input
            type="hidden"
            name={name}
            value={value}
            disabled={disabled}
            key={i}
          />
        ))}
      <label className="neu-input-tags__label" htmlFor={id}>
        {label}
      </label>
      <div
        className="neu-input-tags__control"
        onClick={(e) => {
          if (e.target === e.currentTarget) input.current?.focus();
        }}
      >
        {items.map((s, i) => (
          <span className="neu-input-tags__item" key={i}>
            <span className="neu-input-tags__item-label">
              {slots?.item?.(s) ?? s}
            </span>
            {!readOnly && (
              <button
                type="button"
                disabled={disabled}
                className="neu-input-tags__remove"
                aria-label={removeLabel + ' ' + s}
                onClick={() => remove(i)}
                onKeyDown={(e) => {
                  if (e.key === 'Delete' || e.key === 'Backspace') {
                    e.preventDefault();
                    remove(i);
                  }
                }}
              >
                <span aria-hidden="true">
                  {slots?.removeIcon ?? <Icon name="close" />}
                </span>
              </button>
            )}
          </span>
        ))}
        <input
          id={id}
          className="neu-input-tags__input"
          value={text}
          ref={input}
          disabled={disabled}
          readOnly={readOnly}
          autoComplete={autoComplete}
          autoFocus={autoFocus}
          tabIndex={tabIndex}
          maxLength={maxLength}
          minLength={minLength}
          placeholder={placeholder}
          title={title}
          aria-label={ariaLabel || undefined}
          aria-labelledby={labelledBy || undefined}
          aria-busy={loading}
          aria-required={required || ariaRequired}
          required={needsTag}
          // A draft is not a submitted tag. Until the first tag is added,
          // required rejects empty text and the empty pattern rejects drafts.
          pattern={needsTag ? '' : undefined}
          aria-invalid={invalid}
          onFocus={() => {
            focus(true);
            if (completeOnFocus) hide(false);
          }}
          aria-describedby={
            (describedBy ? describedBy + ' ' : '') +
            id +
            '-summary' +
            (hint ? ' ' + id + '-hint' : '')
          }
          aria-controls={visible ? id + '-choices' : undefined}
          onChange={(e) => {
            hide(false);
            highlight(-1);
            edit(e.target.value);
          }}
          onPaste={(e) => {
            const raw = e.clipboardData.getData('text/plain');
            if (fixed || !/[,\r\n]/.test(raw)) return;
            e.preventDefault();
            const node = e.currentTarget;
            add(
              (
                text.slice(0, node.selectionStart ?? text.length) +
                raw +
                text.slice(node.selectionEnd ?? text.length)
              ).split(/[,\r\n]+/),
              true,
            );
          }}
          onKeyDown={(e) => {
            if (e.nativeEvent.isComposing || fixed) return;
            if (e.key === 'Escape' && visible) {
              e.stopPropagation();
              hide(true);
              highlight(-1);
            } else if (
              (e.key === 'ArrowDown' || e.key === 'ArrowUp') &&
              matches.length
            ) {
              e.preventDefault();
              highlight(
                active < 0
                  ? e.key === 'ArrowDown'
                    ? 0
                    : matches.length - 1
                  : (active +
                      (e.key === 'ArrowDown' ? 1 : -1) +
                      matches.length) %
                      matches.length,
              );
            } else if (e.key === 'Enter' || e.key === ',') {
              e.preventDefault();
              add([matches[active] ?? text]);
            } else if (!text && e.key === 'Backspace' && items.length) {
              e.preventDefault();
              remove(items.length - 1);
            }
          }}
        />
      </div>
      {hint && (
        <p className="neu-input-tags__hint" id={id + '-hint'}>
          {hint}
        </p>
      )}
      <span
        className="neu-input-tags__live"
        role="status"
        id={id + '-summary'}
        aria-live="polite"
      >
        {matches[active] ?? items.join(', ')}
      </span>
      {visible && (
        <div
          className="neu-input-tags__panel"
          style={{ maxHeight: scrollHeight, overflowY: 'auto' }}
          id={id + '-choices'}
          onKeyDown={(e) => {
            if (e.key === 'Escape') {
              e.stopPropagation();
              hide(true);
              input.current?.focus();
            }
          }}
        >
          {slots?.header}
          {!matches.length && !loading && (
            <div className="neu-input-tags__empty" role="status">
              {emptyLabel}
            </div>
          )}
          <div className="neu-input-tags__options">
            {matches.map((s, i) => (
              <Fragment key={s}>
                {groupBy &&
                  (i === 0 || groupBy(s) !== groupBy(matches[i - 1]!)) && (
                    <div className="neu-input-tags__group" role="presentation">
                      {slots?.group?.(groupBy(s)) ?? groupBy(s)}
                    </div>
                  )}
                <button
                  type="button"
                  key={s}
                  className={cx(
                    'neu-input-tags__option',
                    active === i && 'neu-input-tags__option--active',
                  )}
                  id={id + '-choice-' + i}
                  onMouseDown={(e) => e.preventDefault()}
                  onMouseEnter={() => {
                    if (focusOnHover) highlight(i);
                  }}
                  onClick={() => add([s])}
                >
                  {slots?.option?.(s) ?? s}
                </button>
              </Fragment>
            ))}{' '}
          </div>
          {slots?.footer}
        </div>
      )}
    </div>
  );
}
