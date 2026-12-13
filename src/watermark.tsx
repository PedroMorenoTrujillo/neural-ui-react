'use client';
import { useId, type ReactNode } from 'react';
import { clamp } from './shared.js';
export function Watermark({
  text,
  children,
  spacing = 240,
  rotation = -24,
  opacity = 0.16,
}: {
  text: string;
  children: ReactNode;
  spacing?: number;
  rotation?: number;
  opacity?: number;
}) {
  const id = useId(),
    tile = Number.isFinite(spacing) ? Math.max(64, spacing) : 240,
    angle = Number.isFinite(rotation) ? rotation % 360 : 0;
  return (
    <div
      style={{ position: 'relative', isolation: 'isolate', minInlineSize: 0 }}
    >
      {text && (
        <span
          style={{
            position: 'absolute',
            clipPath: 'inset(50%)',
            width: 1,
            height: 1,
            overflow: 'hidden',
          }}
        >
          {text}
        </span>
      )}
      {children}
      {text && (
        <svg
          aria-hidden="true"
          focusable="false"
          width="100%"
          height="100%"
          style={{
            position: 'absolute',
            inset: 0,
            pointerEvents: 'none',
            userSelect: 'none',
            zIndex: 1,
            color: 'var(--neu-watermark-color,currentColor)',
            font: '600 var(--neu-watermark-size,1rem) sans-serif',
            opacity: Number.isFinite(opacity) ? clamp(opacity, 0, 1) : 0.16,
          }}
        >
          <defs>
            <pattern
              id={id}
              patternUnits="userSpaceOnUse"
              width={tile}
              height={tile / 2}
            >
              <text
                textAnchor="middle"
                dominantBaseline="central"
                x={tile / 2}
                y={tile / 4}
                fill="currentColor"
                transform={
                  'rotate(' + angle + ' ' + tile / 2 + ' ' + tile / 4 + ')'
                }
              >
                {text}
              </text>
            </pattern>
          </defs>
          <rect width="100%" height="100%" fill={'url(#' + id + ')'} />
        </svg>
      )}
    </div>
  );
}
