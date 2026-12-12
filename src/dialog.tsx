'use client';
import { Icon } from './icons.js';
import { useEffect, useId, useRef } from 'react';
import type { ReactNode } from 'react';
export type DialogProps = {
  placement?: 'center' | 'bottom' | 'start' | 'end';
  initialFocus?: React.RefObject<HTMLElement | null>;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  title: string;
  description?: string;
  children: ReactNode;
  footer?: ReactNode;
  closeLabel?: string;
  size?: 'sm' | 'md' | 'lg' | 'xl' | 'full';
};
export function Dialog({
  placement = 'center',
  open,
  initialFocus,
  onOpenChange,
  title,
  description,
  children,
  footer,
  closeLabel = 'Close',
  size = 'md',
}: DialogProps) {
  const node = useRef<HTMLDialogElement>(null);
  const id = useId();
  useEffect(() => {
    const dialog = node.current;
    if (!dialog) return;
    if (open && !dialog.open) {
      dialog.showModal();
      if (initialFocus?.current && dialog.contains(initialFocus.current))
        initialFocus.current.focus();
    } else if (!open && dialog.open) dialog.close();
  }, [open, initialFocus]);
  return (
    <dialog
      data-placement={placement}
      ref={node}
      className={'neu-react-dialog neu-react-dialog--' + size}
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
      aria-labelledby={id + '-title'}
      aria-describedby={description ? id + '-description' : undefined}
      onCancel={(event) => {
        event.preventDefault();
        onOpenChange(false);
      }}
      onClose={() => {
        if (open && !node.current?.open) onOpenChange(false);
      }}
    >
      <header className="neu-dialog__header">
        <h2 className="neu-dialog__title" id={id + '-title'}>
          {title}
        </h2>
        <button
          autoFocus
          className="neu-dialog__action"
          type="button"
          aria-label={closeLabel}
          onClick={() => onOpenChange(false)}
        >
          <Icon name="close" size={18} />
        </button>
      </header>
      <div className="neu-dialog__body">
        <div className="neu-dialog__content">
          {description && <p id={id + '-description'}>{description}</p>}
          {children}
        </div>
      </div>
      {footer && <footer className="neu-react-dialog__footer">{footer}</footer>}
    </dialog>
  );
}
