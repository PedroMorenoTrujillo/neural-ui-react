'use client';
import { useState, useRef } from 'react';
import { Icon } from './icons.js';
import type { Branch } from './tree-select.js';
export type TreeProps = {
  label: string;
  nodes: readonly Branch[];
  onSelect?: (node: Branch) => void;
  selected?: string;
  checked?: readonly string[];
  onCheckedChange?: (values: string[]) => void;
  defaultSelected?: string;
  defaultExpanded?: readonly string[];
};
export function Tree({
  label,
  nodes,
  onSelect,
  selected,
  checked,
  onCheckedChange,
  defaultSelected,
  defaultExpanded = [],
}: TreeProps) {
  const [expanded, expand] = useState(() => new Set(defaultExpanded));
  const [local, choose] = useState(defaultSelected);
  const [active, focus] = useState<string>();
  const refs = useRef(new Map<string, HTMLLIElement>());
  type Row = {
    node: Branch;
    parent?: Branch;
    level: number;
    size: number;
    pos: number;
  };
  const rows: Row[] = [];
  function walk(list: readonly Branch[], level = 1, parent?: Branch) {
    list.forEach((node, i) => {
      rows.push({ node, level, parent, size: list.length, pos: i + 1 });
      if (node.children && expanded.has(node.value))
        walk(node.children, level + 1, node);
    });
  }
  walk(nodes);
  const current =
    rows.find((r) => r.node.value === active)?.node ??
    rows.find((r) => r.node.value === (selected ?? local))?.node ??
    nodes[0];
  function toggle(node: Branch) {
    expand((prev) => {
      const next = new Set(prev);
      if (next.has(node.value)) next.delete(node.value);
      else next.add(node.value);
      return next;
    });
  }
  function select(node: Branch) {
    if (node.disabled) return;
    if (checked)
      onCheckedChange?.(
        checked.includes(node.value)
          ? checked.filter((k) => k !== node.value)
          : [...checked, node.value],
      );
    else choose(node.value);
    onSelect?.(node);
  }
  return (
    <ul
      className="neu-tree neu-tree__list neu-tree__list--root"
      role="tree"
      aria-multiselectable={checked ? true : undefined}
      aria-label={label}
    >
      {rows.map(({ node, parent, level, size, pos }, index) => {
        const open = expanded.has(node.value),
          branch = !!node.children?.length,
          marked = checked
            ? checked.includes(node.value)
            : (selected ?? local) === node.value;
        return (
          <li
            key={node.value}
            role="treeitem"
            aria-expanded={branch ? open : undefined}
            aria-disabled={node.disabled}
            aria-checked={checked ? marked : undefined}
            aria-selected={checked ? undefined : marked}
            aria-level={level}
            aria-setsize={size}
            aria-posinset={pos}
            className="neu-tree__node"
            tabIndex={current === node ? 0 : -1}
            ref={(el) => {
              if (el) refs.current.set(node.value, el);
              else refs.current.delete(node.value);
            }}
            onFocus={() => focus(node.value)}
            onClick={(e) => {
              e.currentTarget.focus();
              if (node.disabled) return;
              if (
                branch &&
                (!checked || (e.target as Element).closest('.neu-tree__toggle'))
              )
                toggle(node);
              if (
                checked &&
                branch &&
                (e.target as Element).closest('.neu-tree__toggle')
              )
                return;
              select(node);
            }}
            onKeyDown={(e) => {
              const rtl = getComputedStyle(e.currentTarget).direction === 'rtl';
              let target: Branch | undefined;
              switch (e.key) {
                case 'ArrowDown':
                  target = rows[index + 1]?.node;
                  break;
                case 'ArrowUp':
                  target = rows[index - 1]?.node;
                  break;
                case 'Home':
                  target = nodes[0];
                  break;
                case 'End':
                  target = rows.at(-1)?.node;
                  break;
                case rtl ? 'ArrowLeft' : 'ArrowRight':
                  if (branch) {
                    if (!open && !node.disabled) toggle(node);
                    else target = node.children?.[0];
                  }
                  break;
                case rtl ? 'ArrowRight' : 'ArrowLeft':
                  if (branch && open && !node.disabled) toggle(node);
                  else target = parent;
                  break;
                case ' ':
                case 'Enter':
                  select(node);
                  break;
                default:
                  return;
              }
              e.preventDefault();
              if (target) refs.current.get(target.value)?.focus();
            }}
          >
            <span
              className={[
                'neu-tree__row',
                marked && !checked && 'neu-tree__row--selected',
                node.disabled && 'neu-tree__row--disabled',
              ]
                .filter(Boolean)
                .join(' ')}
              style={{
                paddingInlineStart: (level - 1) * 1.125 + 0.375 + 'rem',
              }}
            >
              <span
                aria-hidden="true"
                className={
                  'neu-tree__toggle' +
                  (branch
                    ? open
                      ? ' neu-tree__toggle--open'
                      : ''
                    : ' neu-tree__toggle--placeholder')
                }
              >
                {branch && <Icon name="right" />}
              </span>
              {checked && (
                <span className="neu-tree__checkbox" aria-hidden="true">
                  <span className="neu-tree__mark">
                    {marked && <Icon name="check" size={14} />}
                  </span>
                </span>
              )}
              <span className="neu-tree__content">
                <span className="neu-tree__label">{node.label}</span>
              </span>
            </span>
          </li>
        );
      })}
    </ul>
  );
}
