'use client';
import { useId, useState } from 'react';
export function Tooltip({
  label,
  text,
  onClick,
}: {
  label: string;
  text: string;
  onClick?: () => void;
}) {
  const id = useId(),
    [visible, set] = useState(false);
  return (
    <span
      className="neu-floating-anchor"
      onMouseEnter={() => set(true)}
      onMouseLeave={() => set(false)}
    >
      <button
        type="button"
        className="neu-action"
        aria-describedby={id}
        onClick={onClick}
        onFocus={() => set(true)}
        onBlur={() => set(false)}
        onKeyDown={(e) => {
          if (e.key === 'Escape') set(false);
        }}
      >
        {label}
      </button>
      <span hidden={!visible} role="tooltip" className="neu-floating" id={id}>
        <span className="neu-tooltip__text">{text}</span>
      </span>
    </span>
  );
}
