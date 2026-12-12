import type { ReactNode } from 'react';
export function DetailList({
  children,
  columns = 1,
}: {
  children: ReactNode;
  columns?: number;
}) {
  return (
    <dl
      className="neu-stack"
      style={{
        display: 'grid',
        gridTemplateColumns:
          'repeat(' + Math.max(1, columns) + ',minmax(0,1fr))',
      }}
    >
      {children}
    </dl>
  );
}
