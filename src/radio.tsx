'use client';
import { useId, type ComponentPropsWithRef } from 'react';
export type RadioProps = Omit<
  ComponentPropsWithRef<'input'>,
  'type' | 'children'
> & { label: string; hint?: string; error?: string };
export function Radio({
  label,
  hint,
  error,
  id,
  className,
  'aria-describedby': described,
  ...props
}: RadioProps) {
  const uid = useId(),
    field = id ?? uid;
  return (
    <div className="neu-radio-host">
      <label
        htmlFor={field}
        className={'neu-radio' + (props.disabled ? ' neu-radio--disabled' : '')}
      >
        <input
          type="radio"
          {...props}
          id={field}
          className={['neu-radio__input', className].filter(Boolean).join(' ')}
          aria-invalid={error ? true : props['aria-invalid']}
          aria-describedby={
            [described, (error || hint) && uid + '-help']
              .filter(Boolean)
              .join(' ') || undefined
          }
        />
        <span className="neu-radio__circle">
          <span className="neu-radio__dot" />
        </span>
        <span className="neu-radio__label">{label}</span>
      </label>
      {(error || hint) && (
        <span
          id={uid + '-help'}
          className={'neu-radio__' + (error ? 'error' : 'hint')}
          role={error ? 'alert' : undefined}
        >
          {error || hint}
        </span>
      )}
    </div>
  );
}
