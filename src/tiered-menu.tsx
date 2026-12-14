'use client';
import { Menu, type MenuEntry, type MenuProps } from './menu.js';
export type MenuBranch =
  | { label: string; href: string }
  | { label: string; items: readonly MenuBranch[] };
function entries(branches: readonly (MenuBranch | MenuEntry)[]): MenuEntry[] {
  return branches.map((b, i) => {
    if ('id' in b) return b;
    const id = String(i);
    return 'items' in b
      ? { id, label: b.label, items: entries(b.items) }
      : { id, ...b };
  });
}
export function TieredMenu({
  items,
  label,
  emptyLabel,
  expandedId,
  onGroupChange,
}: {
  items: readonly (MenuBranch | MenuEntry)[];
  label: string;
  emptyLabel?: string;
  expandedId?: MenuProps['expandedId'];
  onGroupChange?: MenuProps['onGroupChange'];
}) {
  return (
    <nav aria-label={label} className="neu-tiered-menu">
      <Menu
        tiered
        emptyLabel={emptyLabel}
        expandedId={expandedId}
        label={label}
        items={entries(items)}
        onGroupChange={onGroupChange}
      />
    </nav>
  );
}
