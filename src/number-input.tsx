'use client';
import { useId, useState, type ComponentPropsWithRef } from 'react';
export type NumberInputProps = Omit<
  ComponentPropsWithRef<'input'>,
  'type' | 'children'
> & {
  label: string;
  formatValue?: (value: number) => string;
  hint?: string;
  error?: string;
  increaseLabel?: string;
  decreaseLabel?: string;
  onCommit?: (value: number | null) => void;
};
export function NumberInput({
  label,
  hint,
  error,
  id,
  className,
  onCommit,
  formatValue,
  increaseLabel = 'Increase',
  decreaseLabel = 'Decrease',
  ...props
}: NumberInputProps) {
  const uid = useId(),
    field = id ?? uid;
  const [raw, update] = useState(String(props.defaultValue ?? ''));
  const value = String(props.value ?? raw);
  const formatted =
    formatValue && value !== '' && Number.isFinite(Number(value))
      ? formatValue(Number(value))
      : undefined;
  function step(up: boolean) {
    const input = document.getElementById(field) as HTMLInputElement;
    if (props.step === 'any') return;
    if (up) input.stepUp();
    else input.stepDown();
    input.dispatchEvent(new Event('input', { bubbles: true }));
  }
  return (
    <div className="neu-number-input neu-number-input--stacked">
      <div
        className={
          'neu-number-input__control' +
          (value !== '' ? ' neu-number-input__control--has-value' : '') +
          (formatted ? ' neu-number-input__control--formatted' : '')
        }
      >
        <input
          {...props}
          type="number"
          aria-valuetext={formatted}
          onChange={(e) => {
            update(e.target.value);
            props.onChange?.(e);
          }}
          onKeyDown={(e) => {
            props.onKeyDown?.(e);
            if (
              e.defaultPrevented ||
              props.readOnly ||
              e.nativeEvent.isComposing
            )
              return;
            const el = e.currentTarget;
            if (e.key === 'Enter') {
              if (el.validity.valid)
                onCommit?.(el.value === '' ? null : el.valueAsNumber);
              return;
            }
            const bound =
              e.key === 'Home' ? el.min : e.key === 'End' ? el.max : '';
            if (bound !== '') {
              e.preventDefault();
              Object.getOwnPropertyDescriptor(
                HTMLInputElement.prototype,
                'value',
              )?.set?.call(el, bound);
              el.dispatchEvent(new Event('input', { bubbles: true }));
            }
          }}
          inputMode="decimal"
          placeholder={props.placeholder || ' '}
          id={field}
          className={['neu-number-input__field', className]
            .filter(Boolean)
            .join(' ')}
          aria-invalid={error ? true : props['aria-invalid']}
          aria-describedby={
            error || hint ? uid + 'help' : props['aria-describedby']
          }
        />
        {formatted && (
          <span className="neu-number-input__display" aria-hidden="true">
            {formatted}
          </span>
        )}
        <span className="neu-number-input__stack">
          {[true, false].map((up) => (
            <button
              type="button"
              className={
                'neu-number-input__btn neu-number-input__btn--' +
                (up ? 'inc' : 'dec')
              }
              key={Number(up)}
              disabled={
                props.disabled || props.readOnly || props.step === 'any'
              }
              aria-label={up ? increaseLabel : decreaseLabel}
              onClick={() => step(up)}
            >
              <svg
                width="14"
                height="14"
                viewBox="0 0 16 16"
                fill="none"
                stroke="currentColor"
                aria-hidden="true"
              >
                <path d={up ? 'M4 10l4-4 4 4' : 'M4 6l4 4 4-4'} />
              </svg>
            </button>
          ))}
        </span>
        {label && (
          <label className="neu-number-input__floating-label" htmlFor={field}>
            {label}
          </label>
        )}
      </div>
      {(error || hint) && (
        <small id={uid + 'help'} role={error ? 'alert' : undefined}>
          {error || hint}
        </small>
      )}
    </div>
  );
}
