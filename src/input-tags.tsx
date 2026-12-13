'use client';
import { Fragment, useId, useState, useRef } from 'react';
import { useValue } from './use-value.js';
import { cx, type State } from './shared.js';
export type InputTagsProps = State<readonly string[]> & {
  label: string;
  removeLabel?: string;
  suggestions?: readonly string[];
  groupBy?: (item: string) => string;
  hint?: string;
  emptyLabel?: string;
  disabled?: boolean;
  readOnly?: boolean;
  maxTags?: number;
  onPasteResult?: (result: { added: string[]; skipped: string[] }) => void;
};
export function InputTags({
  label,
  removeLabel = 'Remove',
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
  const [text, edit] = useState(''),
    [dismiss, hide] = useState(false),
    [cursor, highlight] = useState(-1);
  const id = useId(),
    input = useRef<HTMLInputElement>(null),
    fixed = disabled || readOnly;
  const matches =
    fixed || dismiss || !text.trim() || items.length >= maxTags
      ? []
      : suggestions.filter(
          (s) =>
            !items.includes(s) &&
            s.toLowerCase().startsWith(text.trim().toLowerCase()),
        );
  const visible =
    !fixed &&
    !dismiss &&
    !!text.trim() &&
    items.length < maxTags &&
    suggestions.length > 0;
  function remove(i: number) {
    if (fixed) return;
    set(items.filter((_, index) => index !== i));
    input.current?.focus();
  }
  function add(values: string[], paste = false) {
    if (fixed) return;
    const added: string[] = [],
      skipped: string[] = [];
    for (const raw of values) {
      const item = raw.trim();
      if (!item) continue;
      if (
        items.length + added.length >= maxTags ||
        items.includes(item) ||
        added.includes(item)
      )
        skipped.push(item);
      else added.push(item);
    }
    if (added.length) set([...items, ...added]);
    if (paste) onPasteResult?.({ added, skipped });
    edit('');
    highlight(-1);
    hide(true);
    input.current?.focus();
  }
  return (
    <div
      className={cx(
        'neu-input-tags',
        'neu-input-tags--fluid',
        disabled && 'neu-input-tags--disabled',
      )}
      onBlur={(e) => {
        if (!e.currentTarget.contains(e.relatedTarget)) {
          hide(true);
          highlight(-1);
        }
      }}
    >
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
            <span className="neu-input-tags__item-label">{s}</span>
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
                ×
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
          autoComplete="off"
          aria-describedby={id + '-summary' + (hint ? ' ' + id + '-hint' : '')}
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
                cursor < 0
                  ? e.key === 'ArrowDown'
                    ? 0
                    : matches.length - 1
                  : (cursor +
                      (e.key === 'ArrowDown' ? 1 : -1) +
                      matches.length) %
                      matches.length,
              );
            } else if (e.key === 'Enter' || e.key === ',') {
              e.preventDefault();
              add([matches[cursor] ?? text]);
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
        {matches[cursor] ?? items.join(', ')}
      </span>
      {visible && (
        <div
          className="neu-input-tags__panel"
          id={id + '-choices'}
          onKeyDown={(e) => {
            if (e.key === 'Escape') {
              e.stopPropagation();
              hide(true);
              input.current?.focus();
            }
          }}
        >
          {!matches.length && (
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
                      {groupBy(s)}
                    </div>
                  )}
                <button
                  type="button"
                  key={s}
                  className={cx(
                    'neu-input-tags__option',
                    cursor === i && 'neu-input-tags__option--active',
                  )}
                  onClick={() => add([s])}
                >
                  {s}
                </button>
              </Fragment>
            ))}{' '}
          </div>
        </div>
      )}
    </div>
  );
}
