import type { ReactNode } from 'react';
export function BlockUI({
  blocked,
  label,
  children,
}: {
  blocked: boolean;
  label: string;
  children: ReactNode;
}) {
  return (
    <div className="neu-block-ui__host" style={{ position: 'relative' }}>
      <div inert={blocked} aria-busy={blocked}>
        {children}
      </div>
      {blocked && (
        <div
          className="neu-block-ui__overlay"
          style={{ position: 'absolute', inset: 0 }}
          role="status"
        >
          <span className="neu-block-ui__message">{label}</span>
        </div>
      )}
    </div>
  );
}
