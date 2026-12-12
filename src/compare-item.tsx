import type { ReactNode } from 'react';
export function CompareItem({
  background,
  children,
}: {
  background: string;
  children: ReactNode;
}) {
  return (
    <div
      style={{
        background,
        color: '#172235',
        display: 'grid',
        placeItems: 'center',
        height: '100%',
        minHeight: 130,
        width: '100%',
      }}
    >
      {children}
    </div>
  );
}
