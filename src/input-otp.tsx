'use client';
import { useState } from 'react';
import type { State } from './shared.js';
import { useValue } from './use-value.js';
export function InputOtp({
  label,
  length = 6,
  onComplete,
  type = 'numeric',
  disabled,
  readOnly,
  required,
  id,
  name,
  minLength,
  maxLength,
  'aria-invalid': invalid,
  'aria-describedby': described,
  ...state
}: State<string> & {
  label: string;
  length?: number;
  type?: 'numeric' | 'alphanumeric';
  disabled?: boolean;
  readOnly?: boolean;
  required?: boolean;
  id?: string;
  name?: string;
  minLength?: number;
  maxLength?: number;
  'aria-invalid'?: boolean;
  'aria-describedby'?: string;
  onComplete?: (code: string) => void;
}) {
  const [input, set] = useValue(state, ''),
    [focus, mark] = useState(-1);
  const numeric = type === 'numeric';
  const limit = Math.max(1, Math.min(length, maxLength ?? length));
  const minimum = Math.max(1, Math.min(minLength ?? limit, limit));
  const sanitize = (raw: string) =>
    raw.replace(numeric ? /\D/g : /[^a-z0-9]/gi, '').slice(0, limit);
  const v = sanitize(input);
  function update(raw: string) {
    if (disabled || readOnly) return;
    const code = sanitize(raw);
    set(code);
    if (code.length === limit && v !== code) onComplete?.(code);
  }
  return (
    <label
      style={{ position: 'relative', display: 'inline-flex', maxWidth: '100%' }}
    >
      <span
        className="neu-input-otp"
        style={{ opacity: disabled ? 0.55 : undefined }}
        aria-hidden="true"
      >
        {Array.from({ length: limit }, (_, i) => (
          <span
            key={i}
            style={{
              display: 'grid',
              placeItems: 'center',
              outline: i === focus ? '2px solid var(--neu-primary)' : undefined,
            }}
            className={
              'neu-input-otp__cell' +
              (v[i] ? ' neu-input-otp__cell--filled' : '')
            }
          >
            {v[i]}
          </span>
        ))}
      </span>
      <input
        aria-label={label}
        id={id}
        name={name}
        disabled={disabled}
        readOnly={readOnly}
        required={required}
        aria-invalid={invalid}
        aria-describedby={described}
        inputMode={numeric ? 'numeric' : 'text'}
        minLength={minimum}
        autoComplete="one-time-code"
        value={v}
        pattern={
          (numeric ? '[0-9]' : '[a-zA-Z0-9]') +
          '{' +
          minimum +
          ',' +
          limit +
          '}'
        }
        style={{
          position: 'absolute',
          inset: 0,
          width: '100%',
          height: '100%',
          opacity: 0,
          cursor: disabled ? 'not-allowed' : 'text',
        }}
        onFocus={() => mark(Math.min(v.length, limit - 1))}
        onBlur={() => mark(-1)}
        onSelect={(e) =>
          mark(Math.min(e.currentTarget.selectionStart ?? 0, limit - 1))
        }
        onChange={(e) => update(e.target.value)}
      />
    </label>
  );
}
