'use client';
import { Button } from './button.js';
import {
  useId,
  useLayoutEffect,
  useRef,
  useState,
  type ReactNode,
} from 'react';

export type TooltipProps = {
  label: string;
  icon?: string;
  /** Plain text or non-interactive JSX. Use Popover for interactive content. */
  text: ReactNode;
  onClick?: () => void;
};

export function Tooltip({ label, icon, text, onClick }: TooltipProps) {
  const id = useId();
  const [visible, setVisible] = useState(false);
  const anchor = useRef<HTMLSpanElement>(null);
  const panel = useRef<HTMLSpanElement>(null);
  const hovering = useRef(false);

  useLayoutEffect(() => {
    const host = anchor.current;
    const tip = panel.current;
    if (!visible || !host || !tip) return;
    // The top layer escapes clipping ancestors without moving the description
    // out of its theme, SSR tree or enclosing dialog.
    tip.showPopover?.();
    const doc = host.ownerDocument;
    const win = doc.defaultView!;
    const viewport = win.visualViewport;
    const position = () => {
      const rect = host.getBoundingClientRect();
      const left = (viewport?.offsetLeft ?? 0) + 8;
      const top = (viewport?.offsetTop ?? 0) + 8;
      const right =
        left + (viewport?.width ?? doc.documentElement.clientWidth) - 16;
      const bottom =
        top + (viewport?.height ?? doc.documentElement.clientHeight) - 16;
      const width = tip.offsetWidth;
      const height = tip.offsetHeight;
      const start =
        win.getComputedStyle(host).direction === 'rtl'
          ? rect.right - width
          : rect.left;
      const above =
        bottom - rect.bottom < height + 6 &&
        rect.top - top > bottom - rect.bottom;
      const y = above ? rect.top - height - 6 : rect.bottom + 6;
      tip.dataset.side = above ? 'top' : 'bottom';
      tip.style.left = Math.max(left, Math.min(start, right - width)) + 'px';
      tip.style.top = Math.max(top, Math.min(y, bottom - height)) + 'px';
    };
    const escape = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setVisible(false);
    };
    const outside = (event: PointerEvent) => {
      if (!event.composedPath().includes(host)) setVisible(false);
    };
    position();
    const observer = win.ResizeObserver && new win.ResizeObserver(position);
    observer?.observe(host);
    observer?.observe(tip);
    win.addEventListener('scroll', position, true);
    win.addEventListener('resize', position);
    viewport?.addEventListener('resize', position);
    viewport?.addEventListener('scroll', position);
    doc.addEventListener('keydown', escape, true);
    doc.addEventListener('pointerdown', outside, true);
    return () => {
      observer?.disconnect();
      win.removeEventListener('scroll', position, true);
      win.removeEventListener('resize', position);
      viewport?.removeEventListener('resize', position);
      viewport?.removeEventListener('scroll', position);
      doc.removeEventListener('keydown', escape, true);
      doc.removeEventListener('pointerdown', outside, true);
      tip.hidePopover?.();
    };
  }, [visible]);

  return (
    <span
      ref={anchor}
      className="neu-floating-anchor"
      onPointerEnter={(event) => {
        if (event.pointerType === 'touch') return;
        hovering.current = true;
        setVisible(true);
      }}
      onPointerLeave={() => {
        hovering.current = false;
        if (!anchor.current?.matches(':focus-within')) setVisible(false);
      }}
    >
      <Button
        icon={icon}
        aria-label={icon ? label : undefined}
        type="button"
        aria-describedby={id}
        onClick={(event) => {
          // A tap need not focus a button on mobile browsers.
          if (event.detail > 0) setVisible(true);
          onClick?.();
        }}
        onFocus={() => setVisible(true)}
        onBlur={() => {
          if (!hovering.current) setVisible(false);
        }}
      >
        {!icon && label}
      </Button>
      <span
        ref={panel}
        popover="manual"
        hidden={!visible}
        role="tooltip"
        className="neu-floating"
        id={id}
      >
        <span className="neu-tooltip__text">{text}</span>
      </span>
    </span>
  );
}
