'use client';
import {
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
  useId,
  type ReactNode,
} from 'react';
import { Menu, type MenuProps } from './menu.js';
import { Button } from './button.js';
export type ContextMenuProps = MenuProps & {
  children?: (trigger: ReactNode) => ReactNode;
  triggerContent?: ReactNode;
  disabled?: boolean;
};
export function ContextMenu({
  label,
  items,
  children,
  triggerContent,
  disabled = false,
  onClose,
  ...menu
}: ContextMenuProps) {
  const trigger = useRef<HTMLButtonElement>(null),
    panel = useRef<HTMLDivElement>(null),
    id = useId();
  const [point, set] = useState<{ x: number; y: number }>();
  const visible = !!point && !disabled && items.length > 0;
  const callback = useRef(onClose);
  useEffect(() => {
    callback.current = onClose;
  }, [onClose]);
  function close(restore: boolean) {
    set(undefined);
    if (restore) trigger.current?.focus({ preventScroll: true });
    callback.current?.();
  }
  function open() {
    const rect = trigger.current?.getBoundingClientRect();
    if (rect) set({ x: rect.left, y: rect.bottom });
  }
  useLayoutEffect(() => {
    if (!point || !visible || !panel.current) return;
    const popup = panel.current;
    const place = () => {
      popup.style.left =
        Math.max(8, Math.min(point.x, innerWidth - popup.offsetWidth - 8)) +
        'px';
      popup.style.top =
        Math.max(8, Math.min(point.y, innerHeight - popup.offsetHeight - 8)) +
        'px';
    };
    place();
    popup
      .querySelector<HTMLElement>(
        '[role=menuitem]:not(:disabled):not([aria-disabled=true])',
      )
      ?.focus({ preventScroll: true });
    if (!popup.contains(document.activeElement))
      popup.focus({ preventScroll: true });
    const outside = (e: PointerEvent | FocusEvent) => {
      if (
        !popup.contains(e.target as Node) &&
        !trigger.current?.contains(e.target as Node)
      )
        close(false);
    };
    document.addEventListener('pointerdown', outside);
    document.addEventListener('focusin', outside);
    window.addEventListener('resize', place);
    return () => {
      document.removeEventListener('pointerdown', outside);
      document.removeEventListener('focusin', outside);
      window.removeEventListener('resize', place);
    };
  }, [point, visible]);
  useEffect(() => {
    if (!visible && point) set(undefined);
  }, [visible, point]);
  const button = (
    <Button
      ref={trigger}
      disabled={disabled || !items.length}
      aria-label={label}
      variant={triggerContent ? 'ghost' : 'outline'}
      aria-haspopup="menu"
      aria-controls={visible ? id : undefined}
      aria-expanded={visible}
      onClick={() => (visible ? close(true) : open())}
    >
      {triggerContent ?? label}
    </Button>
  );
  return (
    <div
      style={{ width: children ? '100%' : 'fit-content' }}
      onContextMenu={(e) => {
        if (
          disabled ||
          !items.length ||
          panel.current?.contains(e.target as Node)
        )
          return;
        e.preventDefault();
        if (!e.clientX && !e.clientY) open();
        else set({ x: e.clientX, y: e.clientY });
      }}
      onKeyDown={(e) => {
        if (
          !disabled &&
          items.length &&
          (e.key === 'ContextMenu' || (e.key === 'F10' && e.shiftKey))
        ) {
          e.preventDefault();
          open();
        } else if (visible && e.key === 'Escape' && !e.defaultPrevented) {
          e.preventDefault();
          close(true);
        }
      }}
    >
      {children ? children(button) : button}
      {visible && (
        <div
          id={id}
          ref={panel}
          tabIndex={-1}
          style={{
            position: 'fixed',
            zIndex: 'var(--neu-z-overlay,1000)',
            maxWidth: 'calc(100vw - 16px)',
            maxHeight: 'calc(100dvh - 16px)',
            overflow: 'auto',
          }}
        >
          <Menu
            {...menu}
            context
            items={items}
            label={label}
            onClose={() => close(true)}
          />
        </div>
      )}
    </div>
  );
}
