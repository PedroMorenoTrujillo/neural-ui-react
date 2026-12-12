'use client';
import { useState, useRef } from 'react';
import type { Branch } from './tree-select.js';
export type TreeProps = {
  label: string;
  nodes: readonly Branch[];
  onSelect?: (node: Branch) => void;
  selected?: string;
  defaultSelected?: string;
  defaultExpanded?: readonly string[];
};
export function Tree({
  label,
  nodes,
  onSelect,
  selected,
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
    choose(node.value);
    onSelect?.(node);
  }
  return (
    <ul className="neu-tree neu-tree__list" role="tree" aria-label={label}>
      {rows.map(({ node, parent, level, size, pos }, index) => {
        const open = expanded.has(node.value),
          branch = !!node.children?.length;
        return (
          <li
            key={node.value}
            role="treeitem"
            aria-expanded={branch ? open : undefined}
            aria-selected={(selected ?? local) === node.value}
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
              if (branch) toggle(node);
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
                    if (!open) toggle(node);
                    else target = node.children?.[0];
                  }
                  break;
                case rtl ? 'ArrowRight' : 'ArrowLeft':
                  if (branch && open) toggle(node);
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
              className="neu-tree__content"
              style={{ paddingInlineStart: level + 'rem' }}
            >
              <span aria-hidden="true">
                {branch ? (open ? '▾' : '▸') : '•'}
              </span>{' '}
              {node.label}
            </span>
          </li>
        );
      })}
    </ul>
  );
}
