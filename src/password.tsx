'use client';
import { useId, useState } from 'react';
import type { InputProps } from './input.js';
export function Password({
  staticLabel,
  strength,
  toggleable = true,
  showLabel = 'Show',
  hideLabel = 'Hide',
  label,
  hint,
  error,
  id,
  className,
  ...props
}: Omit<InputProps, 'type' | 'startIcon' | 'endIcon' | 'controlSize'> & {
  toggleable?: boolean;
  strength?: { score: 0 | 1 | 2 | 3 | 4; label: string };
  showLabel?: string;
  hideLabel?: string;
}) {
  const [visible, set] = useState(false),
    uid = useId(),
    field = id ?? uid;
  return (
    <div className="neu-password">
      {staticLabel && (
        <label className="neu-password__label" htmlFor={field}>
          {label}
        </label>
      )}
      <div
        className={
          'neu-password__wrap' +
          (props.disabled ? ' neu-password__wrap--disabled' : '') +
          (error ? ' neu-password__wrap--invalid' : '')
        }
      >
        <input
          {...props}
          id={field}
          className={['neu-password__control', className]
            .filter(Boolean)
            .join(' ')}
          placeholder={props.placeholder || ' '}
          type={toggleable && visible ? 'text' : 'password'}
          aria-invalid={error ? true : props['aria-invalid']}
          aria-describedby={
            [props['aria-describedby'], (error || hint) && uid + 'help']
              .filter(Boolean)
              .join(' ') || undefined
          }
        />
        {!staticLabel && (
          <label className="neu-password__floating-label" htmlFor={field}>
            {label}
          </label>
        )}
        {toggleable && (
          <button
            type="button"
            className="neu-password__toggle"
            aria-label={visible ? hideLabel : showLabel}
            disabled={props.disabled}
            onClick={() => set(!visible)}
          >
            <svg
              width="18"
              height="18"
              aria-hidden="true"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
            >
              <path d="M2 12Q12 -3 22 12Q12 27 2 12Z" />
              <circle cx="12" cy="12" r="3" />
              {visible && <path d="M3 3l18 18" />}
            </svg>
          </button>
        )}
      </div>
      {strength && (
        <div
          role="meter"
          aria-label={strength.label}
          aria-valuemin={0}
          aria-valuemax={4}
          aria-valuenow={strength.score}
          className="neu-password__strength"
          data-score={strength.score}
        >
          <span />
          <span />
          <span />
          <span />
        </div>
      )}
      {(hint || error) && (
        <small id={uid + 'help'} role={error ? 'alert' : undefined}>
          {error || hint}
        </small>
      )}
    </div>
  );
}
