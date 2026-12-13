import type { ReactNode } from 'react';
import { clamp } from './shared.js';
export function CompareIndicator(
  props:
    | { embedded: true; children?: ReactNode }
    | { embedded?: false; value: number; label: string },
) {
  if (props.embedded)
    return (
      <span className="neu-compare__indicator" aria-hidden="true">
        {props.children}
      </span>
    );
  return (
    <output className="neu-surface" style={{ display: 'inline-block' }}>
      {props.label} {clamp(props.value)}%
    </output>
  );
}
