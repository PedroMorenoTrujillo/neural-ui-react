import type { ReactNode } from 'react';
export function CompareItem({
  background,
  children,
  position,
}: {
  background?: string;
  children: ReactNode;
  position?: 'before' | 'after';
}) {
  if (position)
    return (
      <div
        className="neu-compare__item"
        data-position={position}
        style={{ background }}
      >
        {children}
      </div>
    );
  return (
    <div
      style={{
        background,
        color: background ? '#172235' : undefined,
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
