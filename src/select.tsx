'use client';
import { useId, useState, useRef, useEffect } from 'react';
import { cx, type State } from './shared.js';
import { useValue } from './use-value.js';
import type { ComponentProps } from 'react';
export type Option = { label: string; value: string; disabled?: boolean };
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

export type SelectProps = State<string> & {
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
};
export function Select({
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
  ...state
}: SelectProps) {
  const uid = useId(),
    field = id ?? uid,
    panel = uid + '-panel',
    control = useRef<HTMLDivElement>(null);
  const [value, set] = useValue(state, ''),
    [shown, show] = useState(false),
    [active, move] = useState(-1),
    [above, flip] = useState(false);
  const selected = options.findIndex((o) => o.value === value),
    invalid = !!error || !!(required && !value),
    open = shown && !disabled && !readOnly;
  const enabled = options.flatMap((o, i) => (o.disabled ? [] : [i]));
  const index = enabled.includes(active) ? active : (enabled[0] ?? -1);
  const buffer = useRef({ text: '', time: 0 });
  function start(last = false) {
    if (disabled || readOnly) return;
    const bounds = control.current?.getBoundingClientRect();
    flip(
      !!bounds &&
        window.innerHeight - bounds.bottom < 240 &&
        bounds.top > window.innerHeight - bounds.bottom,
    );
    move(
      enabled.includes(selected)
        ? selected
        : ((last ? enabled.at(-1) : enabled[0]) ?? -1),
    );
    show(true);
  }
  function choose(i: number) {
    const item = options[i];
    if (!item || item.disabled || readOnly || disabled) return;
    set(item.value);
    show(false);
  }
  useEffect(() => {
    if (open)
      document
        .getElementById(panel + '-' + index)
        ?.scrollIntoView({ block: 'nearest' });
  }, [open, index, panel]);
  useEffect(() => {
    if (disabled || readOnly) show(false);
  }, [disabled, readOnly]);
  return (
    <div
      className={cx(
        'neu-select',
        open && 'neu-select--open',
        open && above && 'neu-select--open-above',
        disabled && 'neu-select--disabled',
        readOnly && 'neu-select--readonly',
        invalid && 'neu-select--error neu-select--invalid',
        selected >= 0 && 'neu-select--filled',
        staticLabel && 'neu-select--no-float',
        !!placeholder && 'neu-select--has-placeholder',
        className,
      )}
    >
      {staticLabel && <span className="neu-select__static-label">{label}</span>}
      <div
        id={field}
        ref={control}
        role="combobox"
        aria-label={label}
        aria-haspopup="listbox"
        aria-required={required}
        aria-invalid={invalid}
        aria-disabled={disabled}
        aria-readonly={readOnly}
        aria-expanded={open}
        aria-controls={open ? panel : undefined}
        aria-describedby={
          error ? uid + '-error' : hint ? uid + '-hint' : undefined
        }
        aria-activedescendant={
          open && index >= 0 ? panel + '-' + index : undefined
        }
        className="neu-select__trigger"
        tabIndex={disabled ? -1 : 0}
        onBlur={() => show(false)}
        onClick={() => (open ? show(false) : start())}
        onKeyDown={(e) => {
          if (
            e.altKey ||
            e.ctrlKey ||
            e.metaKey ||
            e.nativeEvent.isComposing ||
            readOnly ||
            disabled
          )
            return;
          const n = enabled.length;
          switch (e.key) {
            case 'Tab':
              show(false);
              return;
            case 'Escape':
              if (!open) return;
              e.stopPropagation();
              show(false);
              break;
            case 'Enter':
            case ' ':
              if (open) choose(index);
              else start();
              break;
            case 'ArrowDown':
            case 'ArrowUp':
              if (!open) start(e.key === 'ArrowUp');
              else if (n)
                move(
                  enabled[
                    (enabled.indexOf(index) +
                      (e.key === 'ArrowDown' ? 1 : -1) +
                      n) %
                      n
                  ]!,
                );
              break;
            case 'Home':
            case 'End':
              if (!open) start();
              move((e.key === 'Home' ? enabled[0] : enabled.at(-1)) ?? -1);
              break;
            default: {
              if (e.key.length !== 1 || !n) return;
              const text =
                (e.timeStamp - buffer.current.time < 550
                  ? buffer.current.text
                  : '') + e.key.toLocaleLowerCase();
              buffer.current = { text, time: e.timeStamp };
              const match = enabled.find((i) =>
                options[i]!.label.toLocaleLowerCase().startsWith(text),
              );
              if (match !== undefined) {
                if (!open) start();
                move(match);
              }
            }
          }
          e.preventDefault();
        }}
      >
        {!staticLabel && <span className="neu-select__label">{label}</span>}
        <span className="neu-select__value">
          {options[selected]?.label ?? (
            <span className="neu-select__placeholder">{placeholder}</span>
          )}
        </span>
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
      </div>
      {name && (
        <input type="hidden" name={name} disabled={disabled} value={value} />
      )}
      {open && (
        <div
          className={cx(
            'neu-select__panel',
            above && 'neu-select__panel--above',
          )}
          style={{
            position: 'absolute',
            insetInlineStart: 0,
            ...(above ? { bottom: '100%' } : { top: '100%' }),
          }}
          onMouseDown={(e) => e.preventDefault()}
        >
          <div
            role="listbox"
            aria-label={label}
            id={panel}
            className="neu-select__list"
          >
            {options.map((o, i) => (
              <div
                key={o.value}
                id={panel + '-' + i}
                role="option"
                aria-disabled={o.disabled}
                aria-selected={selected === i}
                className={cx(
                  'neu-select__option',
                  index === i && 'neu-select__option--active',
                  selected === i && 'neu-select__option--selected',
                  o.disabled && 'neu-select__option--disabled',
                )}
                onMouseMove={() => {
                  if (!o.disabled) move(i);
                }}
                onClick={() => choose(i)}
              >
                {o.label}
                {selected === i && (
                  <svg
                    aria-hidden="true"
                    className="neu-select__check"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                  >
                    <path d="M5 12l4 4L19 6" />
                  </svg>
                )}
              </div>
            ))}
          </div>
        </div>
      )}
      {hint && !error && (
        <p className="neu-select__hint" id={uid + '-hint'}>
          {hint}
        </p>
      )}
      {error && (
        <small className="neu-select__error" role="alert" id={uid + '-error'}>
          {error}
        </small>
      )}
    </div>
  );
}
