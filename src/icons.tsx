'use client';
import { createContext, useContext, type ReactNode } from 'react';
export type IconResolver = (key: string, size: number) => ReactNode;
export const IconProvider = createContext<IconResolver | undefined>(undefined);
const paths: Record<string, string> = {
  add: 'M12 4v16M4 12h16',
  close: 'M5 5l14 14M19 5L5 19',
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
