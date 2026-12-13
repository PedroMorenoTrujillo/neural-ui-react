'use client';
import { useState } from 'react';
export function Avatar({
  name,
  alt,
  src,
  size = 'md',
  shape = 'circle',
  status,
  statusLabel,
  color,
}: {
  name: string;
  alt?: string;
  src?: string;
  size?: 'xs' | 'sm' | 'md' | 'lg' | 'xl';
  shape?: 'circle' | 'square';
  statusLabel?: string;
  color?: 'blue' | 'green' | 'amber' | 'red' | 'violet' | 'slate';
  status?: 'online' | 'offline' | 'busy' | 'away';
}) {
  const [broken, set] = useState<string>();
  return (
    <span
      role="img"
      aria-label={[alt || name, statusLabel ?? status]
        .filter(Boolean)
        .join(', ')}
      className="neu-avatar-host"
    >
      <span
        className={
          'neu-avatar neu-avatar--' +
          shape +
          ' neu-avatar--' +
          size +
          (color ? ' neu-avatar--' + color : '')
        }
      >
        {src && src !== broken ? (
          <img
            className="neu-avatar__img"
            src={src}
            alt=""
            onError={() => set(src)}
          />
        ) : (
          <span className="neu-avatar__initials">
            {name
              .trim()
              .split(/\s+/)
              .slice(0, 2)
              .map((s) => Array.from(s)[0])
              .join('')
              .toUpperCase()}
          </span>
        )}
      </span>
      {status && (
        <span className={'neu-avatar__status neu-avatar__status--' + status} />
      )}
    </span>
  );
}
