'use client';
import { useId } from 'react';
import { ModalFrame } from './modal-frame.js';
import type { DialogProps } from './dialog.js';
export function ConfirmDialog({
  onConfirm,
  accept = 'Confirm',
  cancel = 'Cancel',
  acceptVariant = 'primary',
  className,
  title,
  description,
  children,
  open,
  onOpenChange,
  initialFocus,
  placement,
  size,
}: Omit<DialogProps, 'footer'> & {
  onConfirm: () => void;
  accept?: string;
  cancel?: string;
  acceptVariant?: 'primary' | 'danger';
}) {
  const id = useId();
  return (
    <ModalFrame
      open={open}
      onOpenChange={onOpenChange}
      initialFocus={initialFocus}
      labelledBy={id + '-title'}
      describedBy={id + '-message'}
      placement={placement}
      className={[
        'neu-confirm-dialog',
        size && 'neu-react-dialog--' + size,
        className,
      ]
        .filter(Boolean)
        .join(' ')}
    >
      <h2 className="neu-confirm-dialog__title" id={id + '-title'}>
        {title}
      </h2>
      {description && (
        <p className="neu-confirm-dialog__message">{description}</p>
      )}
      {typeof children === 'string' ? (
        <p id={id + '-message'} className="neu-confirm-dialog__message">
          {children}
        </p>
      ) : (
        <div id={id + '-message'} className="neu-confirm-dialog__message">
          {children}
        </div>
      )}
      <div className="neu-confirm-dialog__actions">
        <button
          autoFocus
          type="button"
          className="neu-confirm-dialog__btn neu-confirm-dialog__btn--reject"
          onClick={() => onOpenChange(false)}
        >
          {cancel}
        </button>
        <button
          type="button"
          className={
            'neu-confirm-dialog__btn neu-confirm-dialog__btn--' + acceptVariant
          }
          onClick={() => {
            onConfirm();
            onOpenChange(false);
          }}
        >
          {accept}
        </button>
      </div>
    </ModalFrame>
  );
}
