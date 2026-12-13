'use client';
import { Nav, type NavLink } from './nav.js';
export function MegaMenu({
  label,
  groups,
}: {
  label: string;
  groups: readonly { title: string; links: readonly NavLink[] }[];
}) {
  return (
    <details
      onKeyDown={(e) => {
        if (e.key === 'Escape' && e.currentTarget.open) {
          e.currentTarget.open = false;
          e.currentTarget.querySelector('summary')?.focus();
        }
      }}
      className="neu-surface"
    >
      <summary>{label}</summary>
      <div className="neu-row">
        {groups.map((g) => (
          <div key={g.title}>
            <strong>{g.title}</strong>
            <Nav label={g.title} items={g.links} />
          </div>
        ))}
      </div>
    </details>
  );
}
