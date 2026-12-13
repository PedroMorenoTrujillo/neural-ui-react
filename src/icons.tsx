'use client';
import { createContext, useContext, type ReactNode } from 'react';
export type IconResolver = (key: string, size: number) => ReactNode;
export const IconProvider = createContext<IconResolver | undefined>(undefined);
const paths: Record<string, string> = {
  move: 'M8 4L4 8l4 4M4 8h13M16 12l4 4-4 4m4-4H7',
  add: 'M12 4v16M4 12h16',
  close: 'M5 5l14 14M19 5L5 19',
  previous: 'M15 5l-7 7 7 7',
  next: 'M9 5l7 7-7 7',
  rotate: 'M20 11a8 8 0 1 1-3-6l3 3m0-5v5h-5',
  flip: 'M12 3v18M8 5L2 17h6zM16 5l6 12h-6z',
  down: 'M5 9l7 7 7-7',
  check: 'M4 12l5 5L20 6',
};
export function Icon({ name, size = 16 }: { name: string; size?: number }) {
  const resolve = useContext(IconProvider);
  const icon =
    resolve?.(name, size) ??
    (Object.hasOwn(paths, name) && (
      <svg
        width={size}
        height={size}
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
      >
        <path d={paths[name]} />
      </svg>
    ));
  return icon ? (
    <span style={{ display: 'inline-flex' }} aria-hidden="true">
      {icon}
    </span>
  ) : null;
}
