'use client';
import { createContext, useContext, type ReactNode } from 'react';
export type IconContext = {
  key: string;
  size: number;
  strokeWidth: number;
  label: string | null;
};
export type IconResolver = (
  key: string,
  size: number,
  context: IconContext,
) => ReactNode;
export const IconProvider = createContext<IconResolver | undefined>(undefined);

const paths: Record<string, string> = {
  // Neural Icons · edit (outline). Keep the built-in fallback independent of the provider.
  edit: 'M4.25 19.75 5 15.5 15.9 4.6a1.9 1.9 0 0 1 2.7 0l.8.8a1.9 1.9 0 0 1 0 2.7L8.5 19l-4.25.75ZM14.5 6l3.5 3.5M4.75 15.75 8.25 19.25',
  close: 'M5 5l14 14M19 5L5 19',
  previous: 'M15 5l-7 7 7 7',
  next: 'M9 5l7 7-7 7',
  'disclosure-up': 'M5 15l7-7 7 7',
  'disclosure-down': 'M5 9l7 7 7-7',
  'move-left': 'M19 12H5m6-6-6 6 6 6',
  'move-right': 'M5 12h14m-6-6 6 6-6 6',
  'move-up': 'M12 19V5m-6 6 6-6 6 6',
  'move-down': 'M12 5v14m-6-6 6 6 6-6',
  confirm: 'M4 12l5 5L20 6',
  add: 'M12 4v16M4 12h16',
  notifications: 'M18 8a6 6 0 0 0-12 0c0 7-3 7-3 9h18c0-2-3-2-3-9M10 21h4',
  'neutral-trend': 'M5 12h14',
  'zoom-in':
    'M10.5 4a6.5 6.5 0 1 0 0 13 6.5 6.5 0 0 0 0-13M15.5 15.5 21 21M7.5 10.5h6M10.5 7.5v6',
  'zoom-out':
    'M10.5 4a6.5 6.5 0 1 0 0 13 6.5 6.5 0 0 0 0-13M15.5 15.5 21 21M7.5 10.5h6',
  'rotate-counterclockwise': 'M3 9a9 9 0 1 1 1.8 9M3 3v6h6',
  'rotate-clockwise': 'M21 9a9 9 0 1 0-1.8 9M21 3v6h-6',
  'flip-horizontal': 'M12 3v18M8 6 3 12l5 6V6M16 6l5 6-5 6V6',
  'flip-vertical': 'M3 12h18M6 8l6-5 6 5H6M6 16l6 5 6-5H6',
  download: 'M12 3v12m-5-5 5 5 5-5M4 16v5h16v-5',
  'reset-transform': 'M8 3H3v5M16 3h5v5M3 16v5h5M21 16v5h-5M8 8h8v8H8z',
  external:
    'M14 3h7v7m0-7L10 14m0-9H5a2 2 0 0 0-2 2v12a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-5',
  info: 'M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0M12 11v5m0-9v.1',
  warning: 'M12 3 2 21h20L12 3Zm0 6v5m0 3v.1',
  menu: 'M4 6h16M4 12h16M4 18h16',
  camera: 'M2 6h5l2-3h6l2 3h5v15H2zM16 13a4 4 0 1 1-8 0 4 4 0 1 1 8 0',
  scan: 'M3 8V4h4m10 0h4v4M3 16v4h4m10 0h4v-4M7 9v6m3-6v6m4-6v6m3-6v6',
  copy: 'M9 9h11v12H9zM15 5V3H4v12h2',
  braces: 'M9 4H5v6l-2 2 2 2v6h4m6-16h4v6l2 2-2 2v6h-4',
  format: 'M4 5h16M8 10h12M8 15h12M4 20h16',
  print: 'M6 9V3h12v6M6 17H3V9h18v8h-3M6 14h12v7H6z',
  'arrow-both': 'M2 12h20M7 7l-5 5 5 5M17 7l5 5-5 5',
  grip: 'M9 5v.3m0 6.7v.3m0 6.7v.3M15 5v.3m0 6.7v.3m0 6.7v.3',
  bold: 'M6 4h7a4 4 0 0 1 0 8H6zm0 8h8a4 4 0 0 1 0 8H6z',
  italic: 'M10 4h9M5 20h9M14.5 4l-5 16',
  underline: 'M6 4v6a6 6 0 0 0 12 0V4M5 20h14',
  'list-bullets': 'M9 6h12M9 12h12M9 18h12M3 6h.5M3 12h.5M3 18h.5',
  'list-numbered': 'M10 7h11M10 17h11M3 5l1-1v6M3 15a1.5 1.5 0 1 1 3 0L3 20h3',
  link: 'M10 13a5 5 0 0 0 7 0l3-3a5 5 0 0 0-7-7l-2 2M14 11a5 5 0 0 0-7 0l-3 3a5 5 0 0 0 7 7l2-2',
  table: 'M3 4h18v16H3zM3 9h18M3 14h18M9 9v11',
  'double-up': 'M5 18l7-7 7 7M5 11l7-7 7 7',
  search: 'M18 10a7 7 0 1 1-14 0 7 7 0 0 1 14 0m-2 5 5 6',
  bookmark: 'M6 4h12v17l-6-4-6 4z',
  share: 'M12 15V3m-5 5 5-5 5 5M5 11H3v10h18V11h-2',
  // Keep the decorative list number out of the button's visible text label.
  'list-ordered': 'M7 9l4-3v12M7 18h8m3 0h.01',
  trash: 'M3 6h18M9 6V3h6v3M5 6l1 15h12l1-15M10 10v7m4-7v7',
  move: 'M8 4L4 8l4 4M4 8h13M16 12l4 4-4 4m4-4H7',
  save: 'M4 3h12l5 5v13H3V3h1M7 3v6h9V3M7 21v-8h10v8',
};
const glyphs: Record<string, string> = {
  'status-success': '✓',
  'status-error': '×',
  'status-info': 'i',
  'status-warning': '!',
  'validation-error': '!',
  notifications: '•',
  'list-unordered': '•',
  'empty-inbox': '—',
  upload: '↑',
  download: '↓',
  'zoom-in': '+',
  'zoom-out': '−',
  'rotate-clockwise': '↻',
  'rotate-counterclockwise': '↺',
  'flip-horizontal': '⇆',
  'flip-vertical': '⇅',
  'drag-handle': '⋮⋮',
  'format-bold': 'B',
  'format-italic': 'I',
  'format-underline': 'U',
  'insert-link': '↗',
  'external-link': '↗',
  'trend-up': '↗',
  'insert-image': '▧',
  'clear-format': '×',
  'trend-down': '↘',
  currency: '$',
};
const aliases: Record<string, string> = {
  'arrow-left': 'move-left',
  'arrow-down': 'move-down',
  'arrow-up': 'move-up',
  'arrow-right': 'move-right',
  bell: 'notifications',
  down: 'disclosure-down',
  right: 'next',
  check: 'confirm',
  'chevron-up': 'disclosure-up',
  minus: 'neutral-trend',
  flip: 'flip-horizontal',
  rotate: 'rotate-clockwise',
  reset: 'reset-transform',
};
export type IconProps = {
  name: string;
  size?: number;
  strokeWidth?: number;
  label?: string;
};
export function Icon({
  name,
  size = 16,
  strokeWidth = name === 'edit' ? 1.75 : 2,
  label,
}: IconProps) {
  const resolve = useContext(IconProvider);
  const key = Object.hasOwn(aliases, name) ? aliases[name]! : name;
  const context = { key: name, size, strokeWidth, label: label ?? null };
  const icon =
    resolve?.(name, size, context) ??
    (Object.hasOwn(paths, key) ? (
      <svg
        width={size}
        height={size}
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth={strokeWidth}
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden="true"
      >
        <path d={paths[key]} />
      </svg>
    ) : Object.hasOwn(glyphs, key) ? (
      <span
        aria-hidden="true"
        style={{
          display: 'inline-block',
          textAlign: 'center',
          font: 'inherit',
          whiteSpace: 'nowrap',
          lineHeight: 1,
        }}
      >
        {glyphs[key]}
      </span>
    ) : null);
  return icon ? (
    <span
      style={{
        display: 'inline-flex',
        flex: 'none',
        alignItems: 'center',
        justifyContent: 'center',
        width: size,
        height: size,
        lineHeight: 1,
        verticalAlign: 'middle',
      }}
      role={label ? 'img' : undefined}
      aria-label={label || undefined}
      aria-hidden={label ? undefined : true}
    >
      {icon}
    </span>
  ) : null;
}
