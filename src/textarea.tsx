'use client';
import { useId, type ComponentPropsWithRef } from 'react';
export type TextareaProps = Omit<
  ComponentPropsWithRef<'textarea'>,
  'type' | 'children'
> & { label: string; hint?: string; error?: string };
export function Textarea({
  label,
  hint,
  error,
  id,
  className,
  'aria-describedby': described,
  ...props
}: TextareaProps) {
  const uid = useId(),
    field = id ?? uid;
  return (
    <div className="neu-textarea-host">
      <div
        className={[
          'neu-textarea__wrapper',
          error && 'neu-textarea__wrapper--error',
          props.disabled && 'neu-textarea__wrapper--disabled',
        ]
          .filter(Boolean)
          .join(' ')}
      >
        <textarea
          {...props}
          placeholder={props.placeholder || ' '}
          id={field}
          className={['neu-textarea__field', className]
            .filter(Boolean)
            .join(' ')}
          aria-invalid={error ? true : props['aria-invalid']}
          aria-describedby={
            [described, (error || hint) && uid + '-help']
              .filter(Boolean)
              .join(' ') || undefined
          }
        />
        <label className="neu-textarea__label" htmlFor={field}>
          {label}
        </label>
        {(error || hint) && (
          <span
            id={uid + '-help'}
            className={'neu-textarea__' + (error ? 'error' : 'hint')}
            role={error ? 'alert' : undefined}
          >
            {error || hint}
          </span>
        )}
      </div>
    </div>
  );
}
