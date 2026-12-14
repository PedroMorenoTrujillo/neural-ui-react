'use client';
import { Icon } from './icons.js';
import { useId, useState, type ComponentPropsWithRef } from 'react';
export type NumberInputProps = Omit<
  ComponentPropsWithRef<'input'>,
  'type' | 'children'
> & {
  label: string;
  staticLabel?: boolean;
  controlSize?: 'sm' | 'md' | 'lg';
  layout?: 'stacked' | 'horizontal' | 'vertical';
  formatValue?: (value: number) => string;
  hint?: string;
  error?: string;
  increaseLabel?: string;
  decreaseLabel?: string;
  onCommit?: (value: number | null) => void;
};
export function NumberInput({
  label,
  staticLabel,
  controlSize,
  layout = 'stacked',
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
  const button = (up: boolean) => (
    <button
      type="button"
      className={
        'neu-number-input__btn neu-number-input__btn--' + (up ? 'inc' : 'dec')
      }
      key={Number(up)}
      disabled={props.disabled || props.readOnly || props.step === 'any'}
      aria-label={up ? increaseLabel : decreaseLabel}
      onClick={() => step(up)}
    >
      {layout === 'horizontal' ? (
        <Icon name={up ? 'add' : 'minus'} />
      ) : (
        <svg
          className="neu-number-input__chevron"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
          focusable="false"
        >
          <polyline points={up ? '6 15 12 9 18 15' : '6 9 12 15 18 9'} />
        </svg>
      )}
    </button>
  );
  return (
    <div
      className={
        'neu-number-input neu-number-input--' +
        layout +
        (controlSize ? ' neu-number-input--' + controlSize : '') +
        (props.disabled ? ' neu-number-input--disabled' : '')
      }
    >
      {(staticLabel || layout === 'vertical') && label && (
        <label className="neu-number-input__label" htmlFor={field}>
          {label}
        </label>
      )}
      <div
        className={
          'neu-number-input__control' +
          (value !== '' ? ' neu-number-input__control--has-value' : '') +
          (formatted ? ' neu-number-input__control--formatted' : '')
        }
      >
        {layout !== 'stacked' && button(layout === 'vertical')}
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
            [props['aria-describedby'], (error || hint) && uid + 'help']
              .filter(Boolean)
              .join(' ') || undefined
          }
        />
        {formatted && (
          <span className="neu-number-input__display" aria-hidden="true">
            {formatted}
          </span>
        )}
        {layout === 'stacked' ? (
          <span className="neu-number-input__stack">
            {button(true)}
            {button(false)}
          </span>
        ) : (
          button(layout === 'horizontal')
        )}
        {!staticLabel && layout !== 'vertical' && label && (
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
