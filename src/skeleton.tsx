import type { CSSProperties } from 'react';
export function Skeleton({
  borderRadius,
  shape = 'text',
  width = '100%',
  height = '1em',
}: {
  borderRadius?: CSSProperties['borderRadius'];
  shape?: 'text' | 'circle' | 'rect';
  width?: CSSProperties['width'];
  height?: CSSProperties['height'];
}) {
  return (
    <span
      aria-hidden="true"
      className={'neu-skeleton neu-skeleton--' + shape}
      style={{ display: 'block', width, height, borderRadius }}
    />
  );
}
