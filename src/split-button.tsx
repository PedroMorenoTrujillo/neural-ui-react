'use client';
import { MenuButton } from './menu-button.js';
import { Button } from './button.js';
import type { MenuItem } from './menu.js';
export function SplitButton({
  primary,
  actionsLabel,
  disabled,
  loading,
  size,
  tone,
  variant,
  items,
  label,
}: {
  primary: MenuItem;
  actionsLabel?: string;
  disabled?: boolean;
  loading?: boolean;
  size?: 'md' | 'sm' | 'lg';
  tone?: import('./button.js').ButtonTone;
  variant?: import('./button.js').ButtonVariant;
  items: readonly MenuItem[];
  label: string;
}) {
  return (
    <div
      className="neu-split-button"
      role={actionsLabel ? 'group' : undefined}
      aria-label={actionsLabel || undefined}
    >
      <Button
        className="neu-split-button__main"
        size={size}
        tone={tone}
        variant={variant}
        loading={loading}
        disabled={disabled || primary.disabled}
        onClick={primary.onSelect}
      >
        {primary.label}
      </Button>
      <span aria-hidden="true" className="neu-split-button__divider" />
      <MenuButton
        disabled={disabled || loading}
        splitStyle={{ size, variant, tone }}
        split
        iconOnly
        label={label}
        items={items}
      />
    </div>
  );
}
