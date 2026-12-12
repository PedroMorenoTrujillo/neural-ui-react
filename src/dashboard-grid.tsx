import type { ReactNode } from 'react';
export function DashboardGrid({
  children,
  minWidth = 200,
}: {
  children: ReactNode;
  minWidth?: number;
}) {
  return (
    <div
      className="neu-dg__grid"
      style={{
        display: 'grid',
        width: '100%',
        gridTemplateColumns:
          'repeat(auto-fit,minmax(min(100%,' + minWidth + 'px),1fr))',
      }}
    >
      {children}
    </div>
  );
}
