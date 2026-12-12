import type { ReactNode } from 'react';
export function ScrollArea({
  children,
  label,
  height = 200,
}: {
  children: ReactNode;
  label: string;
  height?: number;
}) {
  return (
    <div
      role="region"
      aria-label={label}
      tabIndex={0}
      className="neu-scroll-area__viewport"
      style={{
        overflow: 'auto',
        maxHeight: height,
        overscrollBehavior: 'contain',
        scrollbarGutter: 'stable',
      }}
    >
      {children}
    </div>
  );
}
