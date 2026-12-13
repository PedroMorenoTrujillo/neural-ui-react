'use client';
import { Button } from './button.js';
import { useId, useState } from 'react';
export function Tooltip({
  label,
  icon,
  text,
  onClick,
}: {
  label: string;
  icon?: string;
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
      <Button
        icon={icon}
        aria-label={icon ? label : undefined}
        type="button"

        aria-describedby={id}
        onClick={onClick}
        onFocus={() => set(true)}
        onBlur={() => set(false)}
        onKeyDown={(e) => {
          if (e.key === 'Escape') set(false);
        }}
      >
        {!icon && label}
      </Button>
      <span hidden={!visible} role="tooltip" className="neu-floating" id={id}>
        <span className="neu-tooltip__text">{text}</span>
      </span>
    </span>
  );
}
