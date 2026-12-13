'use client';
import { useId, useRef, useState, type ComponentPropsWithRef } from 'react';
export type ColorPickerProps = Omit<
  ComponentPropsWithRef<'input'>,
  'type' | 'children'
> & { label: string; hideLabel?: boolean; hint?: string; error?: string };
export function ColorPicker({
  label,
  hideLabel,
  hint,
  error,
  id,
  className,
  'aria-describedby': described,
  ...props
}: ColorPickerProps) {
  const uid = useId(),
    field = id ?? uid;
  const [open, set] = useState(false),
    [color, change] = useState(String(props.defaultValue ?? '#000000')),
    trigger = useRef<HTMLButtonElement>(null);
  return (
    <div
      className="neu-cp"
      onBlur={(e) => {
        if (!e.currentTarget.contains(e.relatedTarget)) set(false);
      }}
      onKeyDown={(e) => {
        if (e.key === 'Escape' && open) {
          e.stopPropagation();
          set(false);
          trigger.current?.focus();
        }
      }}
    >
      <button
        type="button"
        className="neu-cp__trigger"
        aria-label={
          hideLabel ? label + ' ' + String(props.value ?? color) : undefined
        }
        ref={trigger}
        aria-expanded={open}
        aria-controls={uid + '-picker'}
        disabled={props.disabled}
        onClick={() => set(!open)}
      >
        <span
          className="neu-cp__swatch"
          style={{ backgroundColor: String(props.value ?? color) }}
        />
        {!hideLabel && label}{' '}
        <span className="neu-cp__value-label neu-cp__hex-label">
          {String(props.value ?? color)}
        </span>
      </button>
      <div hidden={!open} id={uid + '-picker'}>
        <label htmlFor={field}>
          {label}
          <input
            type="color"
            {...props}
            onChange={(e) => {
              change(e.target.value);
              props.onChange?.(e);
            }}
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
      </div>
      {(error || hint) && (
        <small id={uid + '-help'} role={error ? 'alert' : undefined}>
          {error || hint}
        </small>
      )}
    </div>
  );
}
