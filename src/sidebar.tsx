'use client';
import { useId } from 'react';
import { ModalFrame } from './modal-frame.js';
import type { DialogProps } from './dialog.js';
import { Icon } from './icons.js';
export function Sidebar({
  title,
  header,
  ariaLabel,
  persistent = false,
  collapsed = false,
  restoreFocus,
  children,
  footer,
  description,
  closeLabel = 'Close',
  open,
  onOpenChange,
  initialFocus,
  className,
  side = 'start',
  closeOnEscape = true,
  hideHeader = false,
}: Pick<
  DialogProps,
  | 'open'
  | 'onOpenChange'
  | 'initialFocus'
  | 'className'
  | 'title'
  | 'description'
  | 'children'
  | 'footer'
  | 'closeLabel'
> & {
  header?: React.ReactNode;
  ariaLabel?: string;
  persistent?: boolean;
  collapsed?: boolean;
  restoreFocus?: boolean;
  side?: 'start' | 'end';
  closeOnEscape?: boolean;
  hideHeader?: boolean;
}) {
  const id = useId();
  const content = (
    <aside
      role={persistent ? 'complementary' : 'presentation'}
      aria-label={persistent ? ariaLabel || title : undefined}
      style={
        persistent
          ? { height: 'auto', maxHeight: '100%', position: 'relative' }
          : undefined
      }
      className={[
        'neu-sidebar',
        persistent && 'neu-sidebar--persistent',
        collapsed && 'neu-sidebar--collapsed',
        open && 'neu-sidebar--open',
        side === 'end' && 'neu-sidebar--right',
        className,
      ]
        .filter(Boolean)
        .join(' ')}
    >
      {!hideHeader && !collapsed && (
        <div className="neu-sidebar__header">
          <div id={id} className="neu-sidebar__title">
            {header ?? title}
          </div>
          <button
            autoFocus={!persistent}
            type="button"
            className="neu-sidebar__close"
            aria-label={closeLabel}
            onClick={() => onOpenChange(false)}
          >
            <Icon name="close" size={18} />
          </button>
        </div>
      )}
      <div className="neu-sidebar__content">
        {description && <p id={id + '-description'}>{description}</p>}
        {children}
      </div>
      {footer && <div className="neu-sidebar__footer">{footer}</div>}
    </aside>
  );
  if (persistent) return open ? content : null;
  return (
    <ModalFrame
      restoreFocus={restoreFocus}
      open={open}
      onOpenChange={onOpenChange}
      initialFocus={initialFocus}
      closeOnEscape={closeOnEscape}
      label={ariaLabel || (hideHeader || collapsed ? title : undefined)}
      labelledBy={hideHeader || collapsed || ariaLabel ? undefined : id}
      describedBy={description ? id + '-description' : undefined}
      className="neu-sidebar-frame"
    >
      <div
        className={
          open
            ? 'neu-sidebar__overlay neu-sidebar__overlay--visible'
            : 'neu-sidebar__overlay'
        }
        aria-hidden="true"
        onClick={() => onOpenChange(false)}
      />
      {content}
    </ModalFrame>
  );
}
