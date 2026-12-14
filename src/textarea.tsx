'use client';
import { useId, type ComponentPropsWithRef } from 'react';
export type TextareaProps = Omit<
  ComponentPropsWithRef<'textarea'>,
  'type' | 'children'
> & {
  label: string;
  hint?: string;
  error?: string;
  controlSize?: 'sm' | 'md' | 'lg';
  autoResize?: boolean;
  resizable?: boolean;
};
export function Textarea({
  label,
  hint,
  error,
  id,
  className,
  autoResize,
  resizable,
  controlSize,
  'aria-describedby': described,
  ...props
}: TextareaProps) {
  const uid = useId(),
    field = id ?? uid;
  return (
    <div
      className={
        'neu-textarea-host' +
        (controlSize ? ' neu-textarea-host--' + controlSize : '')
      }
    >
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
          style={{
            ...(autoResize
              ? ({
                  fieldSizing: 'content',
                  minBlockSize:
                    `max(var(--neu-textarea-min-height, ${controlSize === 'sm' ? '60px' : controlSize === 'lg' ? '100px' : '80px'}), calc(` +
                    (props.rows ?? 2) +
                    `lh + ${controlSize === 'sm' ? '0.7rem + var(--neu-space-2)' : controlSize === 'lg' ? '1.5rem + var(--neu-space-4)' : '1.25rem + var(--neu-space-3)'} + 2px))`,
                  resize: 'none',
                } as React.CSSProperties)
              : resizable === false
                ? { resize: 'none' as const }
                : {}),
            ...props.style,
          }}
          className={[
            'neu-textarea__field',
            autoResize && 'neu-textarea__field--auto-resize',
            className,
          ]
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
