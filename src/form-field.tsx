'use client';
import { useId, type ReactNode } from 'react';
export function FormField({
  label,
  error,
  hint,
  children,
  prefix,
  suffix,
}: {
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
  const id = useId();
  return (
    <div className="neu-form-field neu-form-field--md">
      <label className="neu-form-field__label" htmlFor={id}>
        {label}
      </label>
      <div className="neu-form-field__control">
        {prefix && <span className="neu-form-field__prefix">{prefix}</span>}
        {children({
          id,
          'aria-describedby': error || hint ? id + '-note' : undefined,
          'aria-invalid': error ? true : undefined,
        })}
        {suffix && <span className="neu-form-field__suffix">{suffix}</span>}
      </div>
      {(error || hint) && (
        <small
          className={error ? 'neu-form-field__error' : 'neu-form-field__hint'}
          id={id + '-note'}
          role={error ? 'alert' : undefined}
        >
          {error || hint}
        </small>
      )}
    </div>
  );
}
