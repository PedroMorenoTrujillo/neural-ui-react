'use client';
import {
  useCallback,
  useId,
  useLayoutEffect,
  useRef,
  useState,
  type ComponentProps,
} from 'react';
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

export type ConfirmationOptions = Omit<
  ComponentProps<typeof ConfirmDialog>,
  'open' | 'onOpenChange' | 'onConfirm'
>;
type Request = {
  options: ConfirmationOptions;
  resolve: (accepted: boolean) => void;
  id: number;
};

/** Render dialog once. Requests run in order, and unmounting cancels outstanding requests. */
export function useConfirmDialog() {
  const queue = useRef<Request[]>([]);
  const mounted = useRef(false);
  const nextId = useRef(0);
  const [active, setActive] = useState<Request>();
  useLayoutEffect(() => {
    mounted.current = true;
    return () => {
      mounted.current = false;
      for (const request of queue.current.splice(0)) request.resolve(false);
    };
  }, []);
  const confirm = useCallback(
    (options: ConfirmationOptions) =>
      new Promise<boolean>((resolve) => {
        if (!mounted.current) return resolve(false);
        const request = { options, resolve, id: ++nextId.current };
        if (queue.current.push(request) === 1) setActive(request);
      }),
    [],
  );
  function finish(accepted: boolean) {
    // Accept also fires onOpenChange(false). Never let it cancel the next request.
    if (!active || active !== queue.current[0]) return;
    queue.current.shift();
    setActive(queue.current[0]);
    active.resolve(accepted);
  }
  const dialog = active ? (
    <ConfirmDialog
      {...active.options}
      key={active.id}
      open
      onConfirm={() => finish(true)}
      onOpenChange={(open) => {
        if (!open) finish(false);
      }}
    />
  ) : null;
  return { confirm, dialog };
}
