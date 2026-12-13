'use client';
import {
  useRef,
  useLayoutEffect,
  useImperativeHandle,
  useId,
  type ComponentPropsWithRef,
} from 'react';
export type CheckboxProps = Omit<
  ComponentPropsWithRef<'input'>,
  'type' | 'children'
> & { indeterminate?: boolean; label: string; hint?: string; error?: string };
export function Checkbox({
  label,
  ref,
  indeterminate = false,
  hint,
  error,
  id,
  className,
  'aria-describedby': described,
  ...props
}: CheckboxProps) {
  const uid = useId(),
    field = id ?? uid;
  const native = useRef<HTMLInputElement>(null);
  useImperativeHandle(ref, () => native.current!, []);
  useLayoutEffect(() => {
    if (native.current) native.current.indeterminate = indeterminate;
  });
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
          ref={native}
          aria-checked={indeterminate ? 'mixed' : props['aria-checked']}
          aria-readonly={props.readOnly || undefined}
          onClick={(e) => {
            if (props.readOnly) e.preventDefault();
            props.onClick?.(e);
          }}
          onChange={
            props.readOnly
              ? undefined
              : indeterminate
                ? (event) => {
                    const control = event.currentTarget;
                    props.onChange?.(event);
                    if (control.getAttribute('aria-checked') === 'mixed')
                      control.indeterminate = true;
                  }
                : props.onChange
          }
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
        <span
          className={
            'neu-checkbox__box' +
            (indeterminate ? ' neu-checkbox__box--mixed' : '')
          }
        >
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
            <path
              className="neu-checkbox__check-mark"
              strokeWidth={1.8}
              d={indeterminate ? 'M2 5H10' : 'M1 5L4.5 8.5L11 1'}
            />
          </svg>
        </span>
        {label && <span className="neu-checkbox__label">{label}</span>}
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
