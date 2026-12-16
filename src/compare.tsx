'use client';
import {
  useRef,
  type CSSProperties,
  type ReactNode,
  type PointerEvent,
} from 'react';
import { useValue } from './use-value.js';
import { clamp, cx } from './shared.js';
import { CompareHandle, type CompareHandleProps } from './compare-handle.js';
import { CompareIndicator } from './compare-indicator.js';
import { CompareItem } from './compare-item.js';
export type CompareProps = Omit<CompareHandleProps, 'embedded' | 'children'> & {
  before: ReactNode;
  after: ReactNode;
  height?: CSSProperties['height'];
  slideOnHover?: boolean;
  components?: {
    Item?: typeof CompareItem;
    Handle?: typeof CompareHandle;
    Indicator?: typeof CompareIndicator;
  };
  handle?: ReactNode;
  indicator?: ReactNode;
  className?: string;
};
export function Compare({
  before,
  after,
  label,
  labelledBy,
  height = 220,
  min = 0,
  max = 100,
  step = 1,
  orientation = 'horizontal',
  disabled = false,
  slideOnHover = false,
  components,
  handle,
  indicator,
  className,
  onValueChangeEnd,
  ...state
}: CompareProps) {
  if (![min, max, step].every(Number.isFinite) || min >= max || step <= 0)
    throw new RangeError('Compare requires min < max and a positive step');
  const [value, set] = useValue(state, (min + max) / 2);
  const {
    Item = CompareItem,
    Handle = CompareHandle,
    Indicator = CompareIndicator,
  } = components ?? {};
  const vertical = orientation === 'vertical';
  const snap = (n: number) =>
    Number(
      (
        min +
        Math.min(
          Math.floor((max - min) / step + 1e-10),
          Math.round((clamp(n, min, max) - min) / step),
        ) *
          step
      ).toPrecision(14),
    );
  const current = snap(value);
  const active = useRef<number | null>(null);
  const last = useRef<number | null>(null);
  function move(e: PointerEvent<HTMLDivElement>) {
    const element = e.currentTarget,
      rect = element.getBoundingClientRect();
    const length = vertical ? rect.height : rect.width;
    if (!length) return;
    const offset = vertical
      ? e.clientY - rect.top
      : getComputedStyle(element).direction === 'rtl'
        ? rect.right - e.clientX
        : e.clientX - rect.left;
    const next = snap(min + ((max - min) * offset) / length);
    if (next !== (last.current ?? current)) set(next);
    last.current = next;
  }
  function finish() {
    const next = last.current;
    active.current = null;
    last.current = null;
    if (!disabled && next !== null) onValueChangeEnd?.(next);
  }
  return (
    <div
      className={cx(
        'neu-compare',
        vertical && 'neu-compare--vertical',
        disabled && 'neu-compare--disabled',
        className,
      )}
      data-slide-on-hover={slideOnHover || undefined}
      style={
        {
          width: '100%',
          height,
          '--neu-compare-percent': (100 * (current - min)) / (max - min) + '%',
        } as CSSProperties
      }
      onPointerDown={(e) => {
        if (disabled || !e.isPrimary || e.button !== 0) return;
        active.current = e.pointerId;
        e.currentTarget.setPointerCapture(e.pointerId);
        e.currentTarget
          .querySelector<HTMLInputElement>('.neu-compare__input')
          ?.focus({ preventScroll: true });
        move(e);
      }}
      onPointerMove={(e) => {
        if (
          !disabled &&
          (active.current === e.pointerId ||
            (slideOnHover &&
              active.current === null &&
              e.pointerType === 'mouse' &&
              e.buttons === 0))
        )
          move(e);
      }}
      onPointerUp={(e) => {
        if (e.pointerId === active.current) finish();
      }}
      onPointerLeave={() => {
        if (slideOnHover && active.current === null) finish();
      }}
      onLostPointerCapture={(e) => {
        if (e.pointerId === active.current) finish();
      }}
      onPointerCancel={() => {
        active.current = null;
        last.current = null;
      }}
    >
      <Item position="before">{before}</Item>
      <Item position="after">{after}</Item>
      <Indicator embedded>{indicator}</Indicator>
      <Handle
        labelledBy={labelledBy}
        embedded
        label={label}
        min={min}
        max={max}
        step={step}
        orientation={orientation}
        disabled={disabled}
        value={current}
        onValueChange={set}
        onValueChangeEnd={onValueChangeEnd}
      >
        {handle}
      </Handle>
    </div>
  );
}
