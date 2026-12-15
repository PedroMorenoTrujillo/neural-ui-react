'use client';
import {
  useEffect,
  useRef,
  useState,
  type ReactNode,
  type CSSProperties,
} from 'react';
function Pane({
  children,
  style,
}: {
  children: ReactNode;
  style: CSSProperties;
}) {
  const ref = useRef<HTMLDivElement>(null),
    [scrollable, set] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    function measure() {
      if (el)
        set(
          el.scrollHeight > el.clientHeight || el.scrollWidth > el.clientWidth,
        );
    }
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(el);
    for (const child of el.children) observer.observe(child);
    return () => observer.disconnect();
  }, [children]);
  return (
    <div
      ref={ref}
      className="neu-splitter__pane"
      tabIndex={scrollable ? 0 : undefined}
      style={style}
    >
      <div className="neu-splitter__pane-slot">{children}</div>
    </div>
  );
}
import { useValue } from './use-value.js';
import { clamp, type State } from './shared.js';
export function Splitter({
  first,
  minSize,
  maxFirstSize,
  vertical = false,
  second,
  label,
  ...state
}: State<number> & {
  minSize?: number;
  maxFirstSize?: number;
  vertical?: boolean;
  first: ReactNode;
  second: ReactNode;
  label: string;
}) {
  const root = useRef<HTMLDivElement>(null);
  const [extent, measure] = useState(0);
  useEffect(() => {
    const el = root.current;
    if (!el || (!minSize && !maxFirstSize)) return;
    const update = () => measure(vertical ? el.clientHeight : el.clientWidth);
    update();
    if (typeof ResizeObserver === 'undefined') return;
    const observer = new ResizeObserver(update);
    observer.observe(el);
    return () => observer.disconnect();
  }, [vertical, minSize, maxFirstSize]);
  const min =
    extent && minSize != null ? clamp((100 * minSize) / extent, 0, 50) : 10;
  const max =
    extent && maxFirstSize && maxFirstSize > 0
      ? clamp((100 * maxFirstSize) / extent, min, 100 - min)
      : 100 - min;
  const [v, set] = useValue(state, 50),
    pct = clamp(v, min, max);
  return (
    <div
      ref={root}
      className={
        'neu-splitter neu-splitter--' + (vertical ? 'vertical' : 'horizontal')
      }
    >
      <Pane style={{ flex: pct + ' 1 0px' }}>{first}</Pane>
      <div
        role="separator"
        aria-label={label}
        aria-orientation={vertical ? 'horizontal' : 'vertical'}
        aria-valuenow={pct}
        aria-valuemin={min}
        aria-valuemax={max}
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
              ? min
              : e.key === 'End'
                ? max
                : clamp(
                    pct +
                      (e.key === (vertical ? 'ArrowDown' : 'ArrowRight')
                        ? step
                        : -step),
                    min,
                    max,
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
              min,
              max,
            ),
          );
        }}
      >
        <span className="neu-splitter__handle-dots" />
      </div>
      <Pane style={{ flex: 100 - pct + ' 1 0px' }}>{second}</Pane>
    </div>
  );
}
