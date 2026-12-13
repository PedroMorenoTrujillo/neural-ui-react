'use client';
import { Icon } from './icons.js';
import { useValue } from './use-value.js';
import { useState, type ReactNode } from 'react';
export type TreeRow = {
  id: string;
  label: string;
  value: ReactNode;
  children?: readonly TreeRow[];
};
export function TreeTable({
  rows,
  caption,
  headers,
  expandedKeys,
  defaultExpandedKeys,
  onExpandedChange,
  density = 'normal',
  borders = 'rows',
  striped,
}: {
  expandedKeys?: string[];
  defaultExpandedKeys?: string[];
  onExpandedChange?: (keys: string[]) => void;
  density?: 'normal' | 'compact' | 'relaxed';
  borders?: 'none' | 'rows' | 'cells';
  striped?: boolean;
  rows: readonly TreeRow[];
  caption: string;
  headers: [string, string];
}) {
  const [expanded, set] = useValue<string[]>(
    {
      value: expandedKeys,
      defaultValue: defaultExpandedKeys,
      onValueChange: onExpandedChange,
    },
    [],
  );
  const [active, focus] = useState<string>();
  function visit(nodes: readonly TreeRow[], depth: number): ReactNode[] {
    return nodes.flatMap((n) => {
      const open = expanded.includes(n.id);
      return [
        <tr
          key={n.id}
          aria-level={depth + 1}
          aria-expanded={n.children?.length ? open : undefined}
          onKeyDown={(e) => {
            const current = e.currentTarget,
              rows = Array.from(current.closest('tbody')!.rows),
              i = rows.indexOf(current);
            const rtl = getComputedStyle(current).direction === 'rtl';
            const expand = rtl ? 'ArrowLeft' : 'ArrowRight',
              collapse = rtl ? 'ArrowRight' : 'ArrowLeft';
            if (!['ArrowDown', 'ArrowUp', expand, collapse].includes(e.key))
              return;
            e.preventDefault();
            let to: HTMLTableRowElement | undefined;
            if (e.key === 'ArrowDown' || e.key === 'ArrowUp')
              to = rows[i + (e.key === 'ArrowDown' ? 1 : -1)];
            else if (e.key === expand) {
              if (!open && n.children?.length) set([...expanded, n.id]);
              else if (open) to = rows[i + 1];
            } else if (open) set(expanded.filter((x) => x !== n.id));
            else
              to = rows
                .slice(0, i)
                .reverse()
                .find((x) => Number(x.getAttribute('aria-level')) === depth);
            if (to) (to.querySelector<HTMLElement>('th button') ?? to).focus();
          }}
          onFocus={() => focus(n.id)}
          tabIndex={
            n.children?.length ? -1 : (active ?? rows[0]?.id) === n.id ? 0 : -1
          }
        >
          <th scope="row" style={{ paddingInlineStart: 12 + depth * 18 }}>
            {n.children?.length ? (
              <button
                type="button"
                tabIndex={(active ?? rows[0]?.id) === n.id ? 0 : -1}
                className="neu-tree-table2__expander"
                aria-expanded={open}
                onClick={() =>
                  set(
                    open
                      ? expanded.filter((x) => x !== n.id)
                      : [...expanded, n.id],
                  )
                }
              >
                <Icon name={open ? 'down' : 'next'} />
                {n.label}
              </button>
            ) : (
              n.label
            )}
          </th>
          <td>{n.value}</td>
        </tr>,
        ...(open ? visit(n.children ?? [], depth + 1) : []),
      ];
    });
  }
  return (
    <div
      className={
        'neu-tree-table2__viewport' +
        (striped ? ' neu-tree-table2__viewport--striped' : '')
      }
      data-density={density}
      data-borders={borders}
    >
      <table
        role="treegrid"
        aria-label={caption}
        className="neu-tree-table2__table"
      >
        <thead>
          <tr>
            {headers.map((h) => (
              <th key={h} scope="col">
                {h}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>{visit(rows, 0)}</tbody>
      </table>
    </div>
  );
}
