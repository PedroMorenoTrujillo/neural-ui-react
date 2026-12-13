'use client';
import { useId, useState } from 'react';
import { useValue } from './use-value.js';
import type { State } from './shared.js';

const slots: Record<string, RegExp> = {
  A: /\p{L}/u,
  '9': /\d/,
  '#': /\d/,
  '*': /[\p{L}\d]/u,
};
export function formatMask(mask: string, raw: string) {
  const chars = Array.from(raw);
  let text = '',
    literal = '',
    i = 0;
  for (const token of mask) {
    const slot = slots[token];
    if (!slot) {
      literal += token;
      if (chars[i] === token) i++;
      continue;
    }
    while (i < chars.length && !slot.test(chars[i]!)) i++;
    if (i === chars.length) break;
    text += literal + chars[i++]!;
    literal = '';
  }
  return text;
}
export type InputMaskProps = State<string> & {
  label: string;
  mask: string;
  placeholder?: string;
  hint?: string;
  id?: string;
  minLength?: number;
  maxLength?: number;
  error?: string;
  'aria-invalid'?: boolean;
  name?: string;
  disabled?: boolean;
  readOnly?: boolean;
  required?: boolean;
};
export function InputMask({
  label,
  mask,
  placeholder,
  hint,
  id: inputId,
  minLength,
  maxLength,
  error,
  'aria-invalid': invalid,
  name,
  disabled,
  readOnly,
  required,
  ...state
}: InputMaskProps) {
  const [value, set] = useValue(state, ''),
    uid = useId(),
    id = inputId ?? uid,
    [composition, draft] = useState<string>();
  const format = (s: string) => formatMask(mask, s).slice(0, maxLength);
  const display = format(value);
  return (
    <div className="neu-input-mask">
      <label className="neu-input-mask__label" htmlFor={id}>
        {label}
      </label>
      <input
        id={id}
        className="neu-input-mask__control"
        autoComplete="off"
        disabled={disabled}
        readOnly={readOnly}
        required={required}
        name={name}
        minLength={minLength}
        maxLength={maxLength}
        aria-invalid={error ? true : invalid}
        aria-describedby={error || hint ? id + '-hint' : undefined}
        value={composition ?? display}
        placeholder={placeholder ?? mask}
        inputMode={/[A*]/.test(mask) ? 'text' : 'numeric'}
        onCompositionStart={() => draft(display)}
        onCompositionEnd={(e) => {
          draft(undefined);
          set(format(e.currentTarget.value));
        }}
        onChange={(e) => {
          const raw = e.target.value;
          if (composition !== undefined) {
            draft(raw);
            return;
          }
          const cursor = e.target.selectionStart ?? raw.length;
          const next = format(raw);
          set(next);
          if (cursor < raw.length) {
            const field = e.currentTarget,
              at = format(raw.slice(0, cursor)).length;
            queueMicrotask(() => {
              if (field.value === next) field.setSelectionRange(at, at);
            });
          }
        }}
      />
      {(error || hint) && (
        <small
          role={error ? 'alert' : undefined}
          id={id + '-hint'}
          className="neu-input-mask__hint"
        >
          {error || hint}
        </small>
      )}
    </div>
  );
}
