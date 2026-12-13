'use client';
export function NotificationCenter({
  items,
  label,
  onRead,
}: {
  items: readonly { id: string; text: string; read: boolean }[];
  label: string;
  onRead: (id: string) => void;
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
      <summary>
        {label} ({items.filter((i) => !i.read).length})
      </summary>
      <ul>
        {items.map((i) => (
          <li key={i.id}>
            <button
              className="neu-action"
              type="button"
              disabled={i.read}
              onClick={() => onRead(i.id)}
            >
              {i.text} {i.read ? '✓' : ''}
            </button>
          </li>
        ))}
      </ul>
    </details>
  );
}
