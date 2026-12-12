'use client';
import { useState } from 'react';
import type { State } from './shared.js';
import { useValue } from './use-value.js';
export function InputOtp({
  label,
  length = 6,
  onComplete,
  ...state
}: State<string> & {
  label: string;
  length?: number;
  onComplete?: (code: string) => void;
}) {
  const [v, set] = useValue(state, ''),
    [focus, mark] = useState(-1);
  function update(raw: string) {
    const code = raw.replace(/\D/g, '').slice(0, length);
    set(code);
    if (code.length === length && v !== code) onComplete?.(code);
  }
  return (
    <label
      style={{ position: 'relative', display: 'inline-flex', maxWidth: '100%' }}
    >
      <span className="neu-input-otp" aria-hidden="true">
        {Array.from({ length }, (_, i) => (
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
        inputMode="numeric"
        autoComplete="one-time-code"
        value={v}
        pattern={'[0-9]{' + length + '}'}
        style={{
          position: 'absolute',
          inset: 0,
          width: '100%',
          height: '100%',
          opacity: 0,
          cursor: 'text',
        }}
        onFocus={() => mark(Math.min(v.length, length - 1))}
        onBlur={() => mark(-1)}
        onSelect={(e) =>
          mark(Math.min(e.currentTarget.selectionStart ?? 0, length - 1))
        }
        onChange={(e) => update(e.target.value)}
      />
    </label>
  );
}
