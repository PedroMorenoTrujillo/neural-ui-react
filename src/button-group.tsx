import type { ReactNode } from 'react';
export function ButtonGroup({
  label,
  'aria-labelledby': labelledBy,
  vertical = false,
  fluid = false,
  children,
}: {
  label: string;
  'aria-labelledby'?: string;
  vertical?: boolean;
  fluid?: boolean;
  children: ReactNode;
}) {
  return (
    <div
      role="group"
      aria-labelledby={labelledBy}
      aria-label={label}
      className={
        'neu-button-group' +
        (vertical
          ? ' neu-button-group--vertical'
          : ' neu-button-group--horizontal') +
        (fluid ? ' neu-button-group--fluid' : '')
      }
    >
      {children}
    </div>
  );
}
