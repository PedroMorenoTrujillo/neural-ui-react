'use client';
import { MenuButton } from './menu-button.js';
import { Button } from './button.js';
import type { MenuItem } from './menu.js';
export function SplitButton({
  primary,
  items,
  label,
}: {
  primary: MenuItem;
  items: readonly MenuItem[];
  label: string;
}) {
  return (
    <div className="neu-split-button">
      <Button
        className="neu-split-button__main"
        disabled={primary.disabled}
        onClick={primary.onSelect}
      >
        {primary.label}
      </Button>
      <MenuButton label={label} items={items} />
    </div>
  );
}
