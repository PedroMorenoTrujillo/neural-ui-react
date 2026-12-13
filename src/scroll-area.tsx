import type { ComponentPropsWithRef } from 'react';
export type ScrollAreaProps = ComponentPropsWithRef<'div'> & {
  label: string;
  height?: number | string;
  masked?: boolean;
  axis?: 'both' | 'x' | 'y';
};
export function ScrollArea({
  children,
  label,
  height = 200,
  masked = false,
  axis = 'both',
  style,
  className,
  ...props
}: ScrollAreaProps) {
  return (
    <div className="neu-scroll-area">
      <div
        role="region"
        aria-label={label}
        tabIndex={0}
        {...props}
        className={[
          'neu-scroll-area__viewport',
          masked && 'neu-scroll-area__viewport--masked',
          className,
        ]
          .filter(Boolean)
          .join(' ')}
        style={{
          overflowX: axis === 'y' ? 'hidden' : 'auto',
          overflowY: axis === 'x' ? 'hidden' : 'auto',
          maxHeight: height,
          overscrollBehavior: 'contain',
          ...style,
        }}
      >
        {children}
      </div>
    </div>
  );
}
