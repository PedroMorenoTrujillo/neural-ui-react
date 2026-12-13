'use client';
import { useId } from 'react';
import { ModalFrame } from './modal-frame.js';
import type { DialogProps } from './dialog.js';
import { Button } from './button.js';
export function BottomSheet({
  title,
  children,
  description,
  footer,
  closeLabel = 'Close',
  className,
  size = 'md',
  open,
  onOpenChange,
  initialFocus,
}: Omit<DialogProps, 'placement'>) {
  const id = useId();
  return (
    <ModalFrame
      open={open}
      onOpenChange={onOpenChange}
      initialFocus={initialFocus}
      labelledBy={id}
      describedBy={description ? id + '-description' : undefined}
      className="neu-bottom-sheet-frame"
    >
      <div
        className="neu-bottom-sheet__backdrop"
        aria-hidden="true"
        onClick={() => onOpenChange(false)}
      />
      <section
        role="presentation"
        className={['neu-bottom-sheet', 'neu-bottom-sheet--' + size, className]
          .filter(Boolean)
          .join(' ')}
      >
        <div className="neu-bottom-sheet__handle" aria-hidden="true" />
        <header className="neu-bottom-sheet__header">
          <h2 id={id}>{title}</h2>
          <Button
            autoFocus
            className="neu-bottom-sheet__close"
            tone="neutral"
            size="sm"
            variant="ghost"
            aria-label={closeLabel}
            icon="close"
            onClick={() => onOpenChange(false)}
          />
        </header>
        <div className="neu-bottom-sheet__body">
          {description && <p id={id + '-description'}>{description}</p>}
          {children}
        </div>
        {footer && <footer>{footer}</footer>}
      </section>
    </ModalFrame>
  );
}
