'use client';
import { useId } from 'react';
import { ModalFrame } from './modal-frame.js';
import type { DialogProps } from './dialog.js';
import { Icon } from './icons.js';
export function Sidebar({
  title,
  children,
  footer,
  description,
  closeLabel = 'Close',
  open,
  onOpenChange,
  initialFocus,
  className,
  side = 'start',
  size,
}: Omit<DialogProps, 'placement'> & { side?: 'start' | 'end' }) {
  const id = useId();
  return (
    <ModalFrame
      dismissOnBackdrop
      open={open}
      onOpenChange={onOpenChange}
      initialFocus={initialFocus}
      labelledBy={id}
      describedBy={description ? id + '-description' : undefined}
      className={[
        'neu-sidebar',
        open && 'neu-sidebar--open',
        side === 'end' && 'neu-sidebar--right',
        size && 'neu-sidebar--' + size,
        className,
      ]
        .filter(Boolean)
        .join(' ')}
    >
      <div className="neu-sidebar__header">
        <div id={id} className="neu-sidebar__title">
          {title}
        </div>
        <button
          autoFocus
          type="button"
          className="neu-sidebar__close"
          aria-label={closeLabel}
          onClick={() => onOpenChange(false)}
        >
          <Icon name="close" />
        </button>
      </div>
      <div className="neu-sidebar__content">
        {description && <p id={id + '-description'}>{description}</p>}
        {children}
      </div>
      {footer && <div className="neu-sidebar__footer">{footer}</div>}
    </ModalFrame>
  );
}
