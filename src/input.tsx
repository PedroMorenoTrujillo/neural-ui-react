'use client';
import { useId, type ComponentPropsWithRef } from 'react';
export type InputProps = Omit<ComponentPropsWithRef<'input'>, 'children'> & {
  label: string;
  staticLabel?: boolean;
  controlSize?: 'sm' | 'md' | 'lg';
  hint?: string;
  error?: string;
};
export function Input({
  label,
  staticLabel,
  controlSize,
  hint,
  error,
  id,
  className,
  'aria-describedby': described,
  ...props
}: InputProps) {
  const uid = useId(),
    field = id ?? uid;
  return (
    <div
      className={
        'neu-input-host' +
        (controlSize ? ' neu-input-host--' + controlSize : '')
      }
    >
      {staticLabel && (
        <label className="neu-input__static-label" htmlFor={field}>
          {label}
        </label>
      )}
      <div
        className={[
          'neu-input__wrapper',
          staticLabel && 'neu-input__wrapper--no-float',
          error && 'neu-input__wrapper--error',
          props.disabled && 'neu-input__wrapper--disabled',
        ]
          .filter(Boolean)
          .join(' ')}
      >
        <input
          type="text"
          {...props}
          placeholder={props.placeholder || ' '}
          id={field}
          className={['neu-input__field', className].filter(Boolean).join(' ')}
          aria-invalid={error ? true : props['aria-invalid']}
          aria-describedby={
            [described, (error || hint) && uid + '-help']
              .filter(Boolean)
              .join(' ') || undefined
          }
        />
        {!staticLabel && (
          <label className="neu-input__label" htmlFor={field}>
            {label}
          </label>
        )}
      </div>
      {(error || hint) && (
        <p
          id={uid + '-help'}
          className={'neu-input__' + (error ? 'error' : 'hint')}
          role={error ? 'alert' : undefined}
        >
          {error || hint}
        </p>
      )}
    </div>
  );
}
