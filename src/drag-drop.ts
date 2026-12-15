'use client';
import { useState, useEffect, type DragEvent } from 'react';

export function neuReorder<T>(
  items: readonly T[],
  from: number,
  to: number,
): readonly T[] {
  const result = items.slice();
  if (
    Number.isInteger(from) &&
    Number.isInteger(to) &&
    from >= 0 &&
    to >= 0 &&
    from < items.length &&
    to < items.length
  )
    result.splice(to, 0, result.splice(from, 1)[0]!);
  return result;
}
export function neuTransfer<T>(
  source: readonly T[],
  target: readonly T[],
  from: number,
  to: number,
) {
  if (
    !Number.isInteger(from) ||
    !Number.isInteger(to) ||
    from < 0 ||
    from >= source.length ||
    to < 0
  )
    return null;
  const item = source[from]!;
  const next = target.slice();
  next.splice(to, 0, item);
  return {
    item,
    source: source.filter((_, index) => index !== from),
    target: next,
  };
}

/** Each hook instance is an independent group. Use buttons for built-in touch and keyboard activation. */
export function useDragDrop<T, Target>({
  onDrop,
  disabled = false,
  accept,
  effect = 'move',
}: {
  onDrop: (item: T, target: Target) => void;
  disabled?: boolean;
  accept?: (item: T, target: Target) => boolean;
  effect?: 'move' | 'copy';
}) {
  const [picked, set] = useState<{ item: T; drag: boolean } | null>(null);
  useEffect(() => {
    if (!picked) return;
    if (disabled) {
      set(null);
      return;
    }
    const cancel = (e: KeyboardEvent) => {
      if (e.key === 'Escape') set(null);
    };
    window.addEventListener('keydown', cancel);
    return () => window.removeEventListener('keydown', cancel);
  }, [picked, disabled]);
  function allowed(target: Target) {
    return (
      !disabled && picked !== null && (accept?.(picked.item, target) ?? true)
    );
  }
  function finish(target: Target) {
    if (!picked || !allowed(target)) return;
    set(null);
    onDrop(picked.item, target);
  }
  return {
    active: disabled ? undefined : picked?.item,
    cancel: () => set(null),
    sourceProps: (item: T) => ({
      draggable: !disabled,
      disabled,
      'aria-pressed':
        !disabled && picked !== null && Object.is(item, picked.item),
      onClick: () => {
        if (!disabled)
          set((current) =>
            current && Object.is(current.item, item)
              ? null
              : { item, drag: false },
          );
      },
      onDragStart: (event: DragEvent<HTMLElement>) => {
        if (disabled) {
          event.preventDefault();
          return;
        }
        event.dataTransfer.effectAllowed = effect;
        event.dataTransfer.setData('text/plain', '');
        set({ item, drag: true });
      },
      onDragEnd: () => set(null),
    }),
    targetProps: (target: Target) => ({
      'aria-disabled': !allowed(target),
      onClick: () => finish(target),
      onDragOver: (event: DragEvent<HTMLElement>) => {
        if (picked?.drag && allowed(target)) {
          event.preventDefault();
          event.dataTransfer.dropEffect = effect;
        }
      },
      onDrop: (event: DragEvent<HTMLElement>) => {
        if (picked?.drag) {
          event.preventDefault();
          finish(target);
        }
      },
    }),
  };
}
