import type { ReactNode } from 'react';
export function Dock({
  label,
  links,
}: {
  label: string;
  links: readonly { label: string; href: string; icon: ReactNode }[];
}) {
  return (
    <nav className="neu-dock" aria-label={label}>
      <div className="neu-dock__container">
        <div className="neu-dock__list">
          {links.map((link) => (
            <a
              className="neu-dock__action"
              key={link.href}
              aria-label={link.label}
              href={link.href}
            >
              {link.icon}
            </a>
          ))}
        </div>
      </div>
    </nav>
  );
}
