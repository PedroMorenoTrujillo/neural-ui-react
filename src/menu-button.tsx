'use client';
import { useRef, useState, useEffect, useId } from 'react';
import { Menu, type MenuProps } from './menu.js';
import { Icon } from './icons.js';
export function MenuButton({
  triggerContent,
  items,
  label,
  onClose,
  onOpenChange,
  iconOnly = false,
  split = false,
  splitStyle,
  showChevron = true,
  disabled = false,
  ...menuProps
}: MenuProps & {
  onOpenChange?: (open: boolean) => void;
  disabled?: boolean;
  splitStyle?: Pick<
    import('./button.js').ButtonProps,
    'size' | 'variant' | 'tone'
  >;
  iconOnly?: boolean;
  triggerContent?: React.ReactNode;
  showChevron?: boolean;
}) {
  const last = useRef(false);
  const id = useId(),
    [requested, update] = useState(false),
    open = requested && !disabled,
    trigger = useRef<HTMLButtonElement>(null),
    panel = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (disabled && requested) {
      update(false);
      onOpenChange?.(false);
    }
  }, [disabled, requested, onOpenChange]);
  function set(value: boolean) {
    if (value !== open) {
      update(value);
      onOpenChange?.(value);
    }
  }
  useEffect(() => {
    if (open) {
      const enabled = panel.current?.querySelectorAll<HTMLElement>(
        '[role=menuitem]:not(:disabled)',
      );
      if (enabled?.length)
        enabled[last.current ? enabled.length - 1 : 0]?.focus();
    }
  }, [open]);
  function close() {
    set(false);
    trigger.current?.focus();
    onClose?.();
  }
  return (
    <div
      className={split ? 'neu-split-button__trigger' : 'neu-menu-button'}
      onBlur={(e) => {
        if (!e.currentTarget.contains(e.relatedTarget)) set(false);
      }}
    >
      <button
        type="button"
        disabled={disabled}
        aria-label={iconOnly ? label : undefined}
        className={
          iconOnly
            ? 'neu-split-button__chevron neu-button neu-button--' +
              (splitStyle?.tone ?? 'brand') +
              ' neu-button--' +
              (splitStyle?.size ?? 'md') +
              ' neu-button--' +
              (splitStyle?.variant ?? 'solid')
            : 'neu-menu-button__trigger'
        }
        aria-haspopup="menu"
        aria-expanded={open}
        aria-controls={open ? id : undefined}
        ref={trigger}
        onClick={() => {
          last.current = false;
          set(!open);
        }}
        onKeyDown={(e) => {
          if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
            last.current = e.key === 'ArrowUp';
            e.preventDefault();
            set(true);
          }
        }}
      >
        {!iconOnly && (triggerContent ?? label)}
        {(iconOnly || showChevron) && <Icon name="disclosure-down" />}
      </button>
      {open && (
        <div
          ref={panel}
          id={id}
          className={
            split ? 'neu-split-button__panel' : 'neu-menu-button__panel'
          }
        >
          <Menu
            {...menuProps}
            split={split}
            items={items}
            label={label}
            onClose={close}
          />
        </div>
      )}
    </div>
  );
}
