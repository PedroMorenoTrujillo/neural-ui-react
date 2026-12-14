'use client';
import { useId, type ReactNode } from 'react';
export function FormField({
  id: base,
  forId,
  size = 'md',
  label,
  error,
  hint,
  children,
  prefix,
  suffix,
}: {
  id?: string;
  forId?: string;
  size?: 'md' | 'sm' | 'lg';
  label: string;
  prefix?: ReactNode;
  suffix?: ReactNode;
  error?: string;
  hint?: string;
  children: (attrs: {
    id: string;
    'aria-describedby'?: string;
    'aria-invalid'?: boolean;
  }) => ReactNode;
}) {
  const generated = useId(),
    field = base || generated,
    id = forId || field;
  return (
    <div className={'neu-form-field neu-form-field--' + size}>
      <label className="neu-form-field__label" htmlFor={id}>
        {label}
      </label>
      <div className="neu-form-field__control">
        {prefix && <span className="neu-form-field__prefix">{prefix}</span>}
        {children({
          id,
          'aria-describedby':
            [hint && field + '-hint', error && field + '-error']
              .filter(Boolean)
              .join(' ') || undefined,
          'aria-invalid': error ? true : undefined,
        })}
        {suffix && <span className="neu-form-field__suffix">{suffix}</span>}
      </div>
      {error && (
        <small
          className="neu-form-field__error"
          id={field + '-error'}
          role="alert"
        >
          {error}
        </small>
      )}
      {hint && (
        <small className="neu-form-field__hint" id={field + '-hint'}>
          {hint}
        </small>
      )}
    </div>
  );
}
