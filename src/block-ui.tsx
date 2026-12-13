import type { ReactNode } from 'react';
export function BlockUI({
  blocked,
  tone,
  spinner = true,
  label,
  children,
}: {
  blocked: boolean;
  tone?: 'light' | 'dark';
  spinner?: boolean;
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
          data-tone={tone}
          style={{ position: 'absolute', inset: 0 }}
          role="status"
        >
          <div className="neu-block-ui__content">
            {spinner && (
              <span className="neu-block-ui__spinner" aria-hidden="true" />
            )}
            <span className="neu-block-ui__message">{label}</span>
          </div>
        </div>
      )}
    </div>
  );
}
