import type { ReactNode } from 'react';
export function DetailItem({
  label,
  children,
}: {
  label: string;
  children: ReactNode;
}) {
  return (
    <div className="neu-detail-item">
      <dt>{label}</dt>
      <dd>{children}</dd>
    </div>
  );
}
