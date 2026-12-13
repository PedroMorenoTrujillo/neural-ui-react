'use client';
import { Icon } from './icons.js';
import { useId } from 'react';
import { ModalFrame } from './modal-frame.js';
import type { ReactNode } from 'react';
export type DialogProps = {
  className?: string;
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
  className,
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
  const id = useId();
  return (
    <ModalFrame
      open={open}
      onOpenChange={onOpenChange}
      initialFocus={initialFocus}
      placement={placement}
      className={[
        'neu-dialog',
        'neu-react-dialog',
        'neu-react-dialog--' + size,
        className,
      ]
        .filter(Boolean)
        .join(' ')}
      labelledBy={id + '-title'}
      describedBy={description ? id + '-description' : undefined}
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
      {footer && (
        <footer className="neu-dialog__footer neu-react-dialog__footer">
          {footer}
        </footer>
      )}
    </ModalFrame>
  );
}
