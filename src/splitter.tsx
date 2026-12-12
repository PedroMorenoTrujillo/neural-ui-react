'use client';
import type { ReactNode } from 'react';
import { useValue } from './use-value.js';
import { clamp, type State } from './shared.js';
export function Splitter({
  first,
  vertical = false,
  second,
  label,
  ...state
}: State<number> & {
  vertical?: boolean;
  first: ReactNode;
  second: ReactNode;
  label: string;
}) {
  const [v, set] = useValue(state, 50),
    pct = clamp(v, 10, 90);
  return (
    <div
      className={
        'neu-splitter neu-splitter--' + (vertical ? 'vertical' : 'horizontal')
      }
    >
      <div className="neu-splitter__pane" style={{ flex: '0 0 ' + pct + '%' }}>
        {first}
      </div>
      <div
        role="separator"
        aria-label={label}
        aria-orientation={vertical ? 'horizontal' : 'vertical'}
        aria-valuenow={pct}
        aria-valuemin={10}
        aria-valuemax={90}
        tabIndex={0}
        style={{ touchAction: 'none' }}
        className="neu-splitter__handle"
        onKeyDown={(e) => {
          if (
            ![
              'Home',
              'End',
              vertical ? 'ArrowUp' : 'ArrowLeft',
              vertical ? 'ArrowDown' : 'ArrowRight',
            ].includes(e.key)
          )
            return;
          e.preventDefault();
          const step =
            !vertical && getComputedStyle(e.currentTarget).direction === 'rtl'
              ? -2
              : 2;
          set(
            e.key === 'Home'
              ? 10
              : e.key === 'End'
                ? 90
                : clamp(
                    pct +
                      (e.key === (vertical ? 'ArrowDown' : 'ArrowRight')
                        ? step
                        : -step),
                    10,
                    90,
                  ),
          );
        }}
        onPointerDown={(e) => e.currentTarget.setPointerCapture(e.pointerId)}
        onPointerMove={(e) => {
          if (!e.currentTarget.hasPointerCapture(e.pointerId)) return;
          const rect = e.currentTarget.parentElement!.getBoundingClientRect();
          const x = vertical
            ? e.clientY - rect.top
            : getComputedStyle(e.currentTarget).direction === 'rtl'
              ? rect.right - e.clientX
              : e.clientX - rect.left;
          set(
            clamp(
              Math.round((100 * x) / (vertical ? rect.height : rect.width)),
              10,
              90,
            ),
          );
        }}
      >
        <span className="neu-splitter__handle-dots" />
      </div>
      <div className="neu-splitter__pane" style={{ flex: 1 }}>
        {second}
      </div>
    </div>
  );
}
