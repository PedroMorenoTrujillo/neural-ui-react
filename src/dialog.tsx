'use client';
import { Icon } from './icons.js';
import { useRef, useId, useState, useEffect } from 'react';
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
  responsive?: boolean;
  maximizable?: boolean;
  resizable?: boolean;
  resizeLabel?: string;
  maximizeLabel?: string;
  restoreLabel?: string;
  layout?: 'auto' | 'viewport';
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
  responsive = true,
  maximizable = false,
  resizable = false,
  resizeLabel = 'Resize dialog',
  maximizeLabel = 'Maximize',
  restoreLabel = 'Restore',
  layout = 'auto',
  size = 'md',
}: DialogProps) {
  const id = useId();
  const [expanded, expand] = useState(false);
  const [dimensions, measure] = useState<{ width: number; height: number }>();
  const drag = useRef<{
    x: number;
    y: number;
    width: number;
    height: number;
    rtl: boolean;
  } | null>(null);
  function resize(width: number, height: number) {
    measure({
      width: Math.min(innerWidth, Math.max(260, width)),
      height: Math.min(innerHeight, Math.max(180, height)),
    });
  }
  const maximized = maximizable && expanded;
  useEffect(() => {
    if (!open) {
      expand(false);
      measure(undefined);
    }
  }, [open]);
  return (
    <ModalFrame
      open={open}
      onOpenChange={onOpenChange}
      initialFocus={initialFocus}
      placement={placement}
      className={[
        'neu-dialog',
        responsive && 'neu-dialog--responsive',
        'neu-dialog--layout-' + layout,
        'neu-react-dialog',
        'neu-react-dialog--' + size,
        className,
      ]
        .filter(Boolean)
        .join(' ')}
      labelledBy={id + '-title'}
      describedBy={description ? id + '-description' : undefined}
    >
      <div
        className="neu-dialog__backdrop"
        aria-hidden="true"
        onClick={() => onOpenChange(false)}
      />
      <div className="neu-dialog__visual-viewport">
        <div className="neu-dialog__viewport">
          <div
            data-placement={placement}
            style={
              resizable && !maximized && dimensions
                ? ({
                    ...dimensions,
                    '--neu-dialog-body-flex': '1 1 auto',
                  } as React.CSSProperties)
                : undefined
            }
            className={[
              'neu-dialog__panel',
              'neu-dialog__panel--' + size,
              'neu-dialog__panel--layout-' + layout,
              responsive && 'neu-dialog__panel--responsive',
              maximized && 'neu-dialog__panel--maximized',
            ]
              .filter(Boolean)
              .join(' ')}
          >
            <div className="neu-dialog__header">
              <h2 className="neu-dialog__title" id={id + '-title'}>
                {title}
              </h2>
              <div className="neu-dialog__actions">
                {maximizable && (
                  <button
                    type="button"
                    className="neu-dialog__action neu-dialog__maximize"
                    aria-label={maximized ? restoreLabel : maximizeLabel}
                    aria-pressed={maximized}
                    onClick={() => expand(!maximized)}
                  >
                    <span
                      className="neu-dialog__maximize-icon"
                      aria-hidden="true"
                    >
                      <svg viewBox="0 0 24 24" fill="none">
                        <path
                          d={
                            maximized
                              ? 'm14 10 7-7m0 0v6m0-6h-6M10 14l-7 7m0 0v-6m0 6h6'
                              : 'M8 3H5a2 2 0 0 0-2 2v3m18 0V5a2 2 0 0 0-2-2h-3M3 16v3a2 2 0 0 0 2 2h3m8 0h3a2 2 0 0 0 2-2v-3'
                          }
                        />
                      </svg>
                    </span>
                  </button>
                )}
                <button
                  autoFocus
                  className="neu-dialog__action neu-dialog__close"
                  type="button"
                  aria-label={closeLabel}
                  onClick={() => onOpenChange(false)}
                >
                  <Icon name="close" size={18} />
                </button>
              </div>
            </div>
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
            {resizable && !maximized && (
              <button
                type="button"
                className="neu-dialog__resize-handle"
                aria-label={resizeLabel}
                onPointerDown={(e) => {
                  if (e.button !== 0 || !e.isPrimary) return;
                  const element = e.currentTarget;
                  const rect = element.parentElement!.getBoundingClientRect();
                  drag.current = {
                    x: e.clientX,
                    y: e.clientY,
                    width: rect.width,
                    height: rect.height,
                    rtl: getComputedStyle(element).direction === 'rtl',
                  };
                  element.setPointerCapture(e.pointerId);
                }}
                onPointerMove={(e) => {
                  const origin = drag.current;
                  if (
                    !origin ||
                    !e.currentTarget.hasPointerCapture(e.pointerId)
                  )
                    return;
                  resize(
                    origin.width +
                      (origin.rtl ? -1 : 1) * 2 * (e.clientX - origin.x),
                    origin.height + 2 * (e.clientY - origin.y),
                  );
                }}
                onLostPointerCapture={() => {
                  drag.current = null;
                }}
                onKeyDown={(e) => {
                  if (
                    ![
                      'ArrowUp',
                      'ArrowDown',
                      'ArrowLeft',
                      'ArrowRight',
                    ].includes(e.key)
                  )
                    return;
                  e.preventDefault();
                  e.stopPropagation();
                  const rect =
                    e.currentTarget.parentElement!.getBoundingClientRect();
                  const step = e.shiftKey ? 40 : 10;
                  const dir =
                    getComputedStyle(e.currentTarget).direction === 'rtl'
                      ? -1
                      : 1;
                  resize(
                    rect.width +
                      dir *
                        (e.key === 'ArrowRight'
                          ? step
                          : e.key === 'ArrowLeft'
                            ? -step
                            : 0),
                    rect.height +
                      (e.key === 'ArrowDown'
                        ? step
                        : e.key === 'ArrowUp'
                          ? -step
                          : 0),
                  );
                }}
              />
            )}
          </div>
        </div>
      </div>
    </ModalFrame>
  );
}
