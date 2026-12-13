'use client';
import { useId, type ComponentPropsWithRef } from 'react';
export type CheckboxProps = Omit<
  ComponentPropsWithRef<'input'>,
  'type' | 'children'
> & { label: string; hint?: string; error?: string };
export function Checkbox({
  label,
  hint,
  error,
  id,
  className,
  'aria-describedby': described,
  ...props
}: CheckboxProps) {
  const uid = useId(),
    field = id ?? uid;
  return (
    <div className="neu-checkbox-host">
      <label
        htmlFor={field}
        className={
          'neu-checkbox' + (props.disabled ? ' neu-checkbox--disabled' : '')
        }
      >
        <input
          type="checkbox"
          {...props}
          aria-readonly={props.readOnly || undefined}
          onClick={(e) => {
            if (props.readOnly) e.preventDefault();
            props.onClick?.(e);
          }}
          onChange={props.readOnly ? undefined : props.onChange}
          id={field}
          className={['neu-checkbox__input', className]
            .filter(Boolean)
            .join(' ')}
          aria-invalid={error ? true : props['aria-invalid']}
          aria-describedby={
            [described, (error || hint) && uid + '-help']
              .filter(Boolean)
              .join(' ') || undefined
          }
        />
        <span className="neu-checkbox__box">
          <svg
            className="neu-checkbox__check"
            viewBox="0 0 12 10"
            fill="none"
            stroke="currentColor"
            strokeWidth={2}
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
          >
            <path className="neu-checkbox__check-mark" d="M1 5L4.5 8.5L11 1" />
          </svg>
        </span>
        <span className="neu-checkbox__label">{label}</span>
      </label>
      {(error || hint) && (
        <span
          id={uid + '-help'}
          className={'neu-checkbox__' + (error ? 'error' : 'hint')}
          role={error ? 'alert' : undefined}
        >
          {error || hint}
        </span>
      )}
    </div>
  );
}
