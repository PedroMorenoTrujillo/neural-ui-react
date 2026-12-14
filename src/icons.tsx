'use client';
import { createContext, useContext, type ReactNode } from 'react';
export type IconResolver = (key: string, size: number) => ReactNode;
export const IconProvider = createContext<IconResolver | undefined>(undefined);
const paths: Record<string, string> = {
  external:
    'M14 3h7v7m0-7L10 14m0-9H5a2 2 0 0 0-2 2v12a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-5',
  info: 'M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0M12 11v5m0-9v.1',
  warning: 'M12 3 2 21h20L12 3Zm0 6v5m0 3v.1',
  menu: 'M4 6h16M4 12h16M4 18h16',
  bell: 'M5 10a7 7 0 0 1 14 0c0 4 2 6 2 8H3c0-2 2-4 2-8M10 21h4',
  camera: 'M2 6h5l2-3h6l2 3h5v15H2zM16 13a4 4 0 1 1-8 0 4 4 0 1 1 8 0',
  scan: 'M3 8V4h4m10 0h4v4M3 16v4h4m10 0h4v-4M7 9v6m3-6v6m4-6v6m3-6v6',
  copy: 'M9 9h11v12H9zM15 5V3H4v12h2',
  braces: 'M9 4H5v6l-2 2 2 2v6h4m6-16h4v6l2 2-2 2v6h-4',
  format: 'M4 5h16M8 10h12M8 15h12M4 20h16',
  download: 'M12 3v13m-6-6 6 6 6-6M3 16v5h18v-5',
  print: 'M6 9V3h12v6M6 17H3V9h18v8h-3M6 14h12v7H6z',
  'arrow-up': 'M12 20V4m-7 7 7-7 7 7',
  'double-up': 'M5 18l7-7 7 7M5 11l7-7 7 7',
  'chevron-up': 'M5 15l7-7 7 7',
  reset: 'M3 5v6h6M3 11a9 9 0 1 1 2 7',
  search: 'M18 10a7 7 0 1 1-14 0 7 7 0 0 1 14 0m-2 5 5 6',
  minus: 'M5 12h14',
  upload: 'M12 16V3m-6 6 6-6 6 6M3 15v6h18v-6',
  bookmark: 'M6 4h12v17l-6-4-6 4z',
  share: 'M12 15V3m-5 5 5-5 5 5M5 11H3v10h18V11h-2',
  trash: 'M3 6h18M9 6V3h6v3M5 6l1 15h12l1-15M10 10v7m4-7v7',
  move: 'M8 4L4 8l4 4M4 8h13M16 12l4 4-4 4m4-4H7',
  save: 'M4 3h12l5 5v13H3V3h1M7 3v6h9V3M7 21v-8h10v8',
  add: 'M12 4v16M4 12h16',
  close: 'M5 5l14 14M19 5L5 19',
  previous: 'M15 5l-7 7 7 7',
  next: 'M9 5l7 7-7 7',
  rotate: 'M20 11a8 8 0 1 1-3-6l3 3m0-5v5h-5',
  flip: 'M12 3v18M8 5L2 17h6zM16 5l6 12h-6z',
  right: 'M9 5l7 7-7 7',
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
