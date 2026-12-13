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
  name,
  disabled,
  readOnly,
  required,
  ...state
}: InputMaskProps) {
  const [value, set] = useValue(state, ''),
    id = useId(),
    [composition, draft] = useState<string>();
  const display = formatMask(mask, value);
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
        aria-describedby={hint ? id + '-hint' : undefined}
        value={composition ?? display}
        placeholder={placeholder ?? mask}
        inputMode={/[A*]/.test(mask) ? 'text' : 'numeric'}
        onCompositionStart={() => draft(display)}
        onCompositionEnd={(e) => {
          draft(undefined);
          set(formatMask(mask, e.currentTarget.value));
        }}
        onChange={(e) => {
          const raw = e.target.value;
          if (composition !== undefined) {
            draft(raw);
            return;
          }
          const cursor = e.target.selectionStart ?? raw.length;
          const next = formatMask(mask, raw);
          set(next);
          if (cursor < raw.length) {
            const field = e.currentTarget,
              at = formatMask(mask, raw.slice(0, cursor)).length;
            queueMicrotask(() => {
              if (field.value === next) field.setSelectionRange(at, at);
            });
          }
        }}
      />
      {hint && (
        <small id={id + '-hint'} className="neu-input-mask__hint">
          {hint}
        </small>
      )}
    </div>
  );
}
