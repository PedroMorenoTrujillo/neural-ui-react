'use client';
import { useLayoutEffect, useRef } from 'react';
import type { ReactNode } from 'react';
import type { DialogProps } from './dialog.js';

type ModalFrameProps = Pick<
  DialogProps,
  'open' | 'onOpenChange' | 'initialFocus' | 'placement' | 'className'
> & {
  children: ReactNode;
  labelledBy?: string;
  describedBy?: string;
  label?: string;
  dismissOnBackdrop?: boolean;
  restoreFocus?: boolean;
  closeOnEscape?: boolean;
};
export function ModalFrame({
  open,
  onOpenChange,
  initialFocus,
  placement,
  className,
  children,
  labelledBy,
  describedBy,
  label,
  dismissOnBackdrop,
  restoreFocus = true,
  closeOnEscape = true,
}: ModalFrameProps) {
  const node = useRef<HTMLDialogElement>(null);

  // Close while the element is still connected so native focus restoration
  // also runs when a parent conditionally unmounts a nested dialog.
  useLayoutEffect(() => {
    const dialog = node.current;
    return () => {
      if (dialog?.open) dialog.close();
    };
  }, []);
  useLayoutEffect(() => {
    const dialog = node.current;
    if (!dialog) return;
    if (open && !dialog.open) {
      if (!restoreFocus && document.activeElement instanceof HTMLElement)
        document.activeElement.blur();
      dialog.showModal();
      if (initialFocus?.current && dialog.contains(initialFocus.current))
        initialFocus.current.focus();
    } else if (!open && dialog.open) dialog.close();
  }, [open, initialFocus, restoreFocus]);
  return (
    <dialog
      data-placement={placement}
      ref={node}
      onClick={(event) => {
        if (!dismissOnBackdrop || event.target !== event.currentTarget) return;
        const rect = event.currentTarget.getBoundingClientRect();
        if (
          event.clientX < rect.left ||
          event.clientX >= rect.right ||
          event.clientY < rect.top ||
          event.clientY >= rect.bottom
        )
          onOpenChange(false);
      }}
      className={className}
      onKeyDown={(event) => {
        if (event.key !== 'Tab' || event.defaultPrevented) return;
        const stops = Array.from(
          event.currentTarget.querySelectorAll<HTMLElement>(
            'a[href],button,input,textarea,select,summary,[contenteditable="true"],[tabindex]',
          ),
        ).filter(
          (el) =>
            el.tabIndex >= 0 &&
            !el.matches(':disabled') &&
            !el.closest('[inert]') &&
            el.getClientRects().length &&
            getComputedStyle(el).visibility === 'visible',
        );
        const first = stops[0],
          last = stops.at(-1);
        if (first && last && event.target === (event.shiftKey ? first : last)) {
          event.preventDefault();
          (event.shiftKey ? last : first).focus();
        }
      }}
      aria-label={label}
      aria-labelledby={labelledBy}
      aria-describedby={describedBy}
      onCancel={(event) => {
        event.preventDefault();
        if (closeOnEscape) onOpenChange(false);
      }}
      onClose={() => {
        if (open && !node.current?.open) onOpenChange(false);
      }}
    >
      {children}
    </dialog>
  );
}
