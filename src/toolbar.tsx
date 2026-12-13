'use client';
import { Button, type ButtonVariant } from './button.js';
import { MenuButton } from './menu-button.js';
import type { MenuItem } from './menu.js';
import { Children, type ReactNode } from 'react';
import type { Tone, Size } from './shared.js';
export type ToolbarProps = {
  label: string;
  children?: ReactNode;
  actions?: readonly (MenuItem & { variant?: ButtonVariant })[];
  maxVisibleActions?: number;
  moreLabel?: string;
  start?: ReactNode;
  center?: ReactNode;
  end?: ReactNode;
  secondary?: ReactNode;
  tone?: Tone;
  size?: Size;
  variant?: 'ghost' | 'soft' | 'solid';
  density?: 'compact' | 'normal' | 'relaxed';
  bordered?: boolean;
  shadow?: boolean;
  wrap?: boolean;
};
export function Toolbar({
  start,
  center,
  end,
  secondary,
  tone = 'neutral',
  size = 'md',
  variant = 'soft',
  density = 'normal',
  bordered,
  shadow,
  wrap = true,
  label,
  children,
  actions = [],
  maxVisibleActions = actions.length,
  moreLabel = 'More actions',
}: ToolbarProps) {
  const limit = Math.max(0, Math.floor(maxVisibleActions));
  const overflow = actions.slice(limit);
  return (
    <div
      role="toolbar"
      aria-label={label}
      className={[
        'neu-toolbar',
        'neu-toolbar--' + size,
        'neu-toolbar--' + tone,
        'neu-toolbar--' + variant,
        'neu-toolbar--density-' + density,
        bordered && 'neu-toolbar--bordered',
        shadow && 'neu-toolbar--shadow',
        wrap ? 'neu-toolbar--wrap' : 'neu-toolbar--nowrap',
      ]
        .filter(Boolean)
        .join(' ')}
      onKeyDown={(e) => {
        if (
          e.defaultPrevented ||
          (e.target as HTMLElement).closest('[role="menu"]')
        )
          return;
        if (!['ArrowLeft', 'ArrowRight', 'Home', 'End'].includes(e.key)) return;
        const buttons = Array.from(
            e.currentTarget.querySelectorAll(
              'button:enabled:not([role=menuitem])',
            ),
          ) as HTMLButtonElement[],
          i = buttons.indexOf(e.target as HTMLButtonElement);
        if (i < 0) return;
        e.preventDefault();
        const step =
          (e.key === 'ArrowRight' ? 1 : -1) *
          (getComputedStyle(e.currentTarget).direction === 'rtl' ? -1 : 1);
        buttons[
          e.key === 'Home'
            ? 0
            : e.key === 'End'
              ? buttons.length - 1
              : (i + step + buttons.length) % buttons.length
        ]?.focus();
      }}
    >
      {start != null && (
        <div className="neu-toolbar__section neu-toolbar__section--start">
          {start}
        </div>
      )}
      {center != null && (
        <div className="neu-toolbar__section neu-toolbar__section--center">
          {center}
        </div>
      )}
      {(children != null || actions.length > 0) && (
        <div className="neu-toolbar__actions">
          {actions.slice(0, limit).map((a) => (
            <div key={a.id} className="neu-toolbar__action-slot">
              <Button
                type="button"
                className="neu-toolbar__action"
                disabled={a.disabled}
                onClick={a.onSelect}
                size={size}
                variant={a.variant ?? 'ghost'}
                tone={tone}
              >
                {a.icon}
                {a.label}
              </Button>
            </div>
          ))}
          {Children.map(
            children,
            (child) =>
              child != null && (
                <div className="neu-toolbar__action-slot">{child}</div>
              ),
          )}
          {overflow.length > 0 && (
            <div className="neu-toolbar__action-slot">
              <div className="neu-toolbar__more">
                <MenuButton label={moreLabel} items={overflow} />
              </div>
            </div>
          )}
        </div>
      )}
      {end != null && (
        <div className="neu-toolbar__section neu-toolbar__section--end">
          {end}
        </div>
      )}
      {secondary != null && (
        <div className="neu-toolbar__section neu-toolbar__section--secondary">
          {secondary}
        </div>
      )}
    </div>
  );
}
