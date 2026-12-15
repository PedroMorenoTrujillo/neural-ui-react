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
            aria-controls={field}
            disabled={props.disabled}
            onClick={() => set(!visible)}
          >
            {visible ? (
              <svg
                width="18"
                height="18"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.75"
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden="true"
              >
                {/* Neural Icons eye-off contour with the full iris used by both v2 states. */}
                <path d="M3 3l18 18M8.2 6.2C9.3 5.9 10.5 5.75 12 5.75c3.75 0 6.75 2.25 9.25 6.25-1.05 1.8-2.15 3.1-3.45 3.8M15.8 17.8c-1.1.3-2.3.45-3.8.45C8.25 18.25 5.25 16 2.75 12c1.05-1.8 2.15-3.1 3.45-3.8" />
                <circle cx="12" cy="12" r="3" />
              </svg>
            ) : (
              <svg
                width="18"
                height="18"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden="true"
              >
                <path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12Z" />
                <circle cx="12" cy="12" r="3" />
              </svg>
            )}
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
