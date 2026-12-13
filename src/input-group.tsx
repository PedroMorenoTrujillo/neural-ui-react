import type { ReactNode } from 'react';
export function InputGroup({
  size = 'md',
  label,
  start,
  attached = false,
  end,
  children,
}: {
  size?: 'md' | 'sm' | 'lg';
  label: string;
  attached?: boolean;
  start?: ReactNode;
  end?: ReactNode;
  children: ReactNode;
}) {
  return (
    <div
      role="group"
      aria-label={label}
      className={
        'neu-input-group neu-input-group--' +
        size +
        (attached ? ' neu-input-group--attached' : '')
      }
    >
      {attached
        ? start
        : start && <span className="neu-form-field__prefix">{start}</span>}
      {children}
      {attached
        ? end
        : end && <span className="neu-form-field__suffix">{end}</span>}
    </div>
  );
}
