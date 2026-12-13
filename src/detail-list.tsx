import type { ReactNode, CSSProperties } from 'react';
export function DetailList({
  children,
  columns = 2,
  label,
}: {
  children: ReactNode;
  columns?: number;
  label?: string;
}) {
  const count = Number.isFinite(columns)
    ? Math.min(4, Math.max(1, Math.round(columns)))
    : 2;
  return (
    <dl
      className="neu-detail-list"
      aria-label={label}
      style={{ '--neu-detail-columns': count } as CSSProperties}
    >
      {children}
    </dl>
  );
}
