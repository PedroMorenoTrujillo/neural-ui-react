'use client';
import { type CSSProperties, useRef, useId, useEffect } from 'react';
import type { MenuItem } from './menu.js';
import { Icon } from './icons.js';
import { useValue } from './use-value.js';

export type SpeedDialProps = {
  triggerIcon?: React.ReactNode;
  items: readonly MenuItem[];
  label: string;
  triggerId?: string;
  describedBy?: string;
  labelledBy?: string;
  tabIndex?: number;
  open?: boolean;
  defaultOpen?: boolean;
  onOpenChange?: (open: boolean) => void;
  direction?:
    | 'up'
    | 'down'
    | 'left'
    | 'right'
    | 'up-left'
    | 'up-right'
    | 'down-left'
    | 'down-right';
  type?: 'linear' | 'circle' | 'semi-circle' | 'quarter-circle';
  radius?: number;
  mask?: boolean;
  disabled?: boolean;
  hideOnClickOutside?: boolean;
  animation?: boolean;
};
export function SpeedDial({
  triggerIcon,
  items,
  label,
  triggerId,
  describedBy,
  labelledBy,
  tabIndex,
  open: controlled,
  defaultOpen,
  onOpenChange,
  direction = 'up',
  type = 'linear',
  radius = 88,
  mask = false,
  disabled,
  hideOnClickOutside = true,
  animation = true,
}: SpeedDialProps) {
  const [expanded, set] = useValue<boolean>(
    {
      value: controlled,
      defaultValue: defaultOpen,
      onValueChange: onOpenChange,
    },
    false,
  );
  const open = expanded && !disabled,
    trigger = useRef<HTMLButtonElement>(null),
    root = useRef<HTMLDivElement>(null),
    id = useId();
  function close() {
    set(false);
    trigger.current?.focus();
  }
  useEffect(() => {
    if (!open || !hideOnClickOutside) return;
    function outside(e: PointerEvent) {
      if (e.target instanceof Node && !root.current?.contains(e.target))
        set(false);
    }
    document.addEventListener('pointerdown', outside);
    return () => document.removeEventListener('pointerdown', outside);
  }, [open, hideOnClickOutside, set]);
  return (
    <div
      ref={root}
      className={'neu-speed-dial neu-speed-dial--' + type}
      data-direction={direction}
      onBlur={(e) => {
        if (open && !e.currentTarget.contains(e.relatedTarget)) set(false);
      }}
      onKeyDown={(e) => {
        if (!open) return;
        if (e.key === 'Escape') {
          e.preventDefault();
          e.stopPropagation();
          close();
          return;
        }
        if (
          ![
            'Home',
            'End',
            'ArrowUp',
            'ArrowDown',
            'ArrowRight',
            'ArrowLeft',
          ].includes(e.key)
        )
          return;
        e.preventDefault();
        const buttons = Array.from(
          e.currentTarget.querySelectorAll<HTMLButtonElement>(
            '[role=group] button:enabled',
          ),
        );
        const i = buttons.indexOf(e.target as HTMLButtonElement),
          n = buttons.length;
        const forwards =
          e.key === 'ArrowDown' ||
          e.key ===
            (getComputedStyle(e.currentTarget).direction === 'rtl'
              ? 'ArrowLeft'
              : 'ArrowRight');
        buttons[
          e.key === 'Home'
            ? 0
            : e.key === 'End'
              ? n - 1
              : i < 0
                ? forwards
                  ? 0
                  : n - 1
                : (i + n + (forwards ? 1 : -1)) % n
        ]?.focus();
      }}
    >
      {open && mask && (
        <div
          aria-hidden="true"
          className="neu-speed-dial__mask"
          onPointerDown={(e) => {
            e.preventDefault();
            close();
          }}
        />
      )}
      <div className="neu-speed-dial__root">
        <button
          className="neu-speed-dial__trigger"
          type="button"
          ref={trigger}
          id={triggerId}
          aria-labelledby={labelledBy}
          aria-describedby={describedBy}
          tabIndex={tabIndex}
          disabled={disabled}
          aria-label={label}
          aria-controls={id}
          aria-expanded={open}
          onClick={() => set(!open)}
        >
          <span
            style={{
              display: 'inline-flex',
              transition: animation ? undefined : 'none',
            }}
            className={
              'neu-speed-dial__trigger-icon' +
              (open ? ' neu-speed-dial__trigger-icon--rotate' : '')
            }
          >
            {triggerIcon ?? <Icon name="add" size={21.6} />}
          </span>
        </button>
        <div
          role="group"
          id={id}
          aria-label={label}
          inert={!open}
          className="neu-speed-dial__list"
        >
          {items.map((item, i) => {
            const arc = type === 'semi-circle' ? Math.PI : Math.PI / 2;
            const center =
              ([
                'right',
                'down-right',
                'down',
                'down-left',
                'left',
                'up-left',
                'up',
                'up-right',
              ].indexOf(direction) *
                Math.PI) /
              4;
            const a =
              type === 'circle'
                ? (i * 2 * Math.PI) / items.length - Math.PI / 2
                : center +
                  (items.length < 2 ? 0 : (i / (items.length - 1) - 0.5) * arc);
            return (
              <div
                key={item.id}
                className={
                  'neu-speed-dial__item' +
                  (open ? ' neu-speed-dial__item--visible' : '')
                }
                style={
                  {
                    '--neu-speed-index': i,
                    '--neu-speed-x': Math.round(radius * Math.cos(a)) + 'px',
                    '--neu-speed-y': Math.round(radius * Math.sin(a)) + 'px',
                    '--neu-speed-delay':
                      (open ? i : items.length - i - 1) * 35 + 'ms',
                    transition: animation ? undefined : 'none',
                  } as CSSProperties
                }
              >
                <button
                  type="button"
                  title={item.label}
                  className="neu-speed-dial__action"
                  disabled={item.disabled}
                  onClick={() => {
                    close();
                    item.onSelect();
                  }}
                >
                  <span aria-hidden="true">
                    {item.icon ?? item.label.slice(0, 1)}
                  </span>
                  <span className="neu-speed-dial__label">
                    {item.content ?? item.label}
                  </span>
                  {item.trailing && (
                    <span className="neu-speed-dial__badge">
                      {item.trailing}
                    </span>
                  )}
                </button>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
