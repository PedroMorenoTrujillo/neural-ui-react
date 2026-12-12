export type MenuBranch =
  | { label: string; href: string }
  | { label: string; items: readonly MenuBranch[] };
function Levels({ items }: { items: readonly MenuBranch[] }) {
  return (
    <ul>
      {items.map((i) => (
        <li key={i.label}>
          {'href' in i ? (
            <a href={i.href}>{i.label}</a>
          ) : (
            <details>
              <summary>{i.label}</summary>
              <Levels items={i.items} />
            </details>
          )}
        </li>
      ))}
    </ul>
  );
}
export function TieredMenu({
  label,
  items,
}: {
  label: string;
  items: readonly MenuBranch[];
}) {
  return (
    <nav aria-label={label}>
      <Levels items={items} />
    </nav>
  );
}
