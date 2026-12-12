'use client';
import { useId, type ReactNode } from 'react';
export function FormField({
  label,
  error,
  hint,
  children,
}: {
  label: string;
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
    <div className="neu-form-field">
      <label className="neu-form-field__label" htmlFor={id}>
        {label}
      </label>
      {children({
        id,
        'aria-describedby': error || hint ? id + '-note' : undefined,
        'aria-invalid': error ? true : undefined,
      })}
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
