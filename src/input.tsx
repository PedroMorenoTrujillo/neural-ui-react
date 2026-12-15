'use client';
import { Icon } from './icons.js';
import { useId, type ReactNode, type ComponentPropsWithRef } from 'react';
export type InputProps = Omit<ComponentPropsWithRef<'input'>, 'children'> & {
  label: string;
  startIcon?: ReactNode;
  endIcon?: ReactNode;
  staticLabel?: boolean;
  controlSize?: 'sm' | 'md' | 'lg';
  hint?: string;
  error?: string;
};
export function Input({
  label,
  startIcon,
  endIcon,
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
      {staticLabel && label && (
        <label className="neu-input__static-label" htmlFor={field}>
          {label}
        </label>
      )}
      <div
        className={[
          'neu-input__wrapper',
          startIcon != null && 'neu-input__wrapper--has-start-icon',
          endIcon != null && 'neu-input__wrapper--has-end-icon',
          staticLabel && 'neu-input__wrapper--no-float',
          error && 'neu-input__wrapper--error',
          props.disabled && 'neu-input__wrapper--disabled',
        ]
          .filter(Boolean)
          .join(' ')}
      >
        {startIcon != null && (
          <span
            className="neu-input__icon neu-input__icon--start"
            aria-hidden="true"
          >
            {startIcon}
          </span>
        )}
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
        {endIcon != null && (
          <span
            className="neu-input__icon neu-input__icon--end"
            aria-hidden="true"
          >
            {endIcon}
          </span>
        )}
      </div>
      {(error || hint) && (
        <span
          id={uid + '-help'}
          className={'neu-input__' + (error ? 'error' : 'hint')}
          role={error ? 'alert' : undefined}
        >
          {error && <Icon name="validation-error" size={13} />}
          {error || hint}
        </span>
      )}
    </div>
  );
}
