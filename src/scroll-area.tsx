'use client';
import type { ComponentPropsWithRef } from 'react';
export type ScrollAreaProps = ComponentPropsWithRef<'div'> & {
  label: string;
  height?: number | string;
  maxWidth?: string;
  variant?: 'auto' | 'always' | 'hidden';
  enhanced?: boolean;
  scrollStep?: number;
  masked?: boolean;
  axis?: 'both' | 'x' | 'y';
};
export function ScrollArea({
  children,
  label,
  height = 200,
  maxWidth,
  variant = 'auto',
  enhanced,
  scrollStep = 40,
  onKeyDown,
  masked = false,
  axis = 'both',
  style,
  className,
  ...props
}: ScrollAreaProps) {
  return (
    <div className="neu-scroll-area" style={{ maxWidth }}>
      <div
        role="region"
        aria-label={label}
        tabIndex={0}
        {...props}
        onKeyDown={(e) => {
          onKeyDown?.(e);
          if (e.defaultPrevented || e.currentTarget !== e.target || !enhanced)
            return;
          const down = e.key === 'ArrowDown',
            up = e.key === 'ArrowUp',
            left = e.key === 'ArrowLeft',
            right = e.key === 'ArrowRight';
          if (
            ((up || down) && axis !== 'x') ||
            ((left || right) && axis !== 'y')
          ) {
            e.preventDefault();
            e.currentTarget.scrollBy({
              top: up ? -scrollStep : down ? scrollStep : 0,
              left: left ? -scrollStep : right ? scrollStep : 0,
            });
          }
        }}
        className={[
          'neu-scroll-area__viewport',
          masked && 'neu-scroll-area__viewport--masked',
          className,
        ]
          .filter(Boolean)
          .join(' ')}
        style={{
          scrollbarWidth:
            variant === 'hidden' ? 'none' : enhanced ? 'thin' : undefined,
          scrollbarGutter: enhanced ? 'stable' : undefined,
          scrollbarColor: enhanced
            ? 'var(--neu-primary) var(--neu-surface-2)'
            : undefined,
          overflowX:
            axis === 'y' ? 'hidden' : variant === 'always' ? 'scroll' : 'auto',
          overflowY:
            axis === 'x' ? 'hidden' : variant === 'always' ? 'scroll' : 'auto',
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
