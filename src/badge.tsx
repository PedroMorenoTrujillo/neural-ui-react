import type { ReactNode } from 'react';
import type { Tone } from './shared.js';
export function Badge({
  children,
  className,
  tone = 'neutral',
  pill = true,
  dot = false,
  outline = false,
  size = 'md',
}: {
  children: ReactNode;
  className?: string;
  tone?: Exclude<Tone, 'brand'>;
  dot?: boolean;
  pill?: boolean;
  outline?: boolean;
  size?: 'sm' | 'md';
}) {
  return (
    <span
      className={[
        'neu-badge',
        className,
        'neu-badge--' + tone,
        'neu-badge--' + size,
        pill && 'neu-badge--pill',
        dot && 'neu-badge--dot',
        outline ? 'neu-badge--outline' : 'neu-badge--soft',
      ]
        .filter(Boolean)
        .join(' ')}
    >
      {dot && <span className="neu-badge__dot" />}
      {children}
    </span>
  );
}
