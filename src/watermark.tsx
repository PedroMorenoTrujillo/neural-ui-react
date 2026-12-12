import type { ReactNode } from 'react';
export function Watermark({
  text,
  children,
}: {
  text: string;
  children: ReactNode;
}) {
  return (
    <div style={{ position: 'relative', overflow: 'hidden' }}>
      <span style={{ position: 'absolute', clipPath: 'inset(50%)' }}>
        {text}
      </span>
      {children}
      <div
        aria-hidden="true"
        style={{
          position: 'absolute',
          inset: 0,
          pointerEvents: 'none',
          opacity: 0.14,
          display: 'flex',
          gap: 32,
          flexWrap: 'wrap',
          alignContent: 'center',
          justifyContent: 'center',
          transform: 'rotate(-24deg)',
        }}
      >
        {Array.from({ length: 24 }, (_, i) => (
          <svg key={i} width="120" height="24">
            <text x="0" y="18" fontWeight="bold" fill="currentColor">
              {text}
            </text>
          </svg>
        ))}
      </div>
    </div>
  );
}
