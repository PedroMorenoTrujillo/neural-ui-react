import type { ReactNode } from 'react';
export function ButtonGroup({
  label,
  vertical = false,
  children,
}: {
  label: string;
  vertical?: boolean;
  children: ReactNode;
}) {
  return (
    <div
      role="group"
      aria-label={label}
      className={
        'neu-button-group' + (vertical ? ' neu-button-group--vertical' : '')
      }
    >
      {children}
    </div>
  );
}
