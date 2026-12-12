import type { ReactNode } from 'react';
export function InputGroup({
  label,
  start,
  end,
  children,
}: {
  label: string;
  start?: ReactNode;
  end?: ReactNode;
  children: ReactNode;
}) {
  return (
    <div
      role="group"
      aria-label={label}
      className="neu-input-group neu-input-group--md"
    >
      {start && <span className="neu-form-field__prefix">{start}</span>}
      {children}
      {end && <span className="neu-form-field__suffix">{end}</span>}
    </div>
  );
}
