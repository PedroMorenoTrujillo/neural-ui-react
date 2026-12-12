'use client';
import { useId, type ComponentPropsWithRef } from 'react';
export type DateInputProps = Omit<
  ComponentPropsWithRef<'input'>,
  'type' | 'children'
> & { label: string; hint?: string; error?: string };
export function DateInput({
  label,
  hint,
  error,
  id,
  className,
  'aria-describedby': described,
  ...props
}: DateInputProps) {
  const uid = useId(),
    field = id ?? uid;
  return (
    <div className="neu-date-input-host">
      <label
        htmlFor={field}
        className="neu-date-input neu-date-input--float neu-date-input--has-value"
      >
        <span className="neu-date-input__trigger">
          <span className="neu-date-input__float-label">{label}</span>
          <input
            type="date"
            {...props}
            id={field}
            className={['neu-date-input__field', className]
              .filter(Boolean)
              .join(' ')}
            aria-invalid={error ? true : props['aria-invalid']}
            aria-describedby={
              [described, (error || hint) && uid + '-help']
                .filter(Boolean)
                .join(' ') || undefined
            }
          />
        </span>
      </label>
      {(error || hint) && (
        <small id={uid + '-help'} role={error ? 'alert' : undefined}>
          {error || hint}
        </small>
      )}
    </div>
  );
}
