'use client';
import { useId, type ComponentPropsWithRef } from 'react';
export type SwitchProps = Omit<
  ComponentPropsWithRef<'input'>,
  'type' | 'children'
> & { label: string; hint?: string; error?: string };
export function Switch({
  label,
  hint,
  error,
  id,
  className,
  'aria-describedby': described,
  ...props
}: SwitchProps) {
  const uid = useId(),
    field = id ?? uid;
  return (
    <div className="neu-switch-host">
      <label
        htmlFor={field}
        className={
          'neu-switch' + (props.disabled ? ' neu-switch--disabled' : '')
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
          role="switch"
          id={field}
          className={['neu-switch__input', className].filter(Boolean).join(' ')}
          aria-invalid={error ? true : props['aria-invalid']}
          aria-describedby={
            [described, (error || hint) && uid + '-help']
              .filter(Boolean)
              .join(' ') || undefined
          }
        />
        <span className="neu-switch__track">
          <span className="neu-switch__thumb" />
        </span>
        <span className="neu-switch__label">{label}</span>
      </label>
      {(error || hint) && (
        <span
          id={uid + '-help'}
          className={'neu-switch__' + (error ? 'error' : 'hint')}
          role={error ? 'alert' : undefined}
        >
          {error || hint}
        </span>
      )}
    </div>
  );
}
