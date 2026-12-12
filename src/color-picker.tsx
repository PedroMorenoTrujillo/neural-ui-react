'use client';
import { useId, type ComponentPropsWithRef } from 'react';
export type ColorPickerProps = Omit<
  ComponentPropsWithRef<'input'>,
  'type' | 'children'
> & { label: string; hint?: string; error?: string };
export function ColorPicker({
  label,
  hint,
  error,
  id,
  className,
  'aria-describedby': described,
  ...props
}: ColorPickerProps) {
  const uid = useId(),
    field = id ?? uid;
  return (
    <div className="neu-cp">
      <label htmlFor={field} className="neu-cp__trigger">
        {label}
        <input
          type="color"
          {...props}
          id={field}
          className={['neu-cp__swatch', className].filter(Boolean).join(' ')}
          aria-invalid={error ? true : props['aria-invalid']}
          aria-describedby={
            [described, (error || hint) && uid + '-help']
              .filter(Boolean)
              .join(' ') || undefined
          }
        />
      </label>
      {(error || hint) && (
        <small id={uid + '-help'} role={error ? 'alert' : undefined}>
          {error || hint}
        </small>
      )}
    </div>
  );
}
