'use client';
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
}: {
  rows: readonly TreeRow[];
  caption: string;
  headers: [string, string];
}) {
  const [expanded, set] = useState<string[]>([]);
  function visit(nodes: readonly TreeRow[], depth: number): ReactNode[] {
    return nodes.flatMap((n) => {
      const open = expanded.includes(n.id);
      return [
        <tr key={n.id}>
          <th scope="row" style={{ paddingInlineStart: 12 + depth * 18 }}>
            {n.children?.length ? (
              <button
                type="button"
                className="neu-action"
                aria-expanded={open}
                onClick={() =>
                  set(
                    open
                      ? expanded.filter((x) => x !== n.id)
                      : [...expanded, n.id],
                  )
                }
              >
                {open ? '−' : '+'} {n.label}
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
    <div className="neu-react-tree-table">
      <table>
        <caption>{caption}</caption>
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
