'use client';
import {
  Fragment,
  type ReactNode,
  useId,
  useState,
  useRef,
  useEffect,
} from 'react';
import { Icon } from './icons.js';
type Base = {
  id: string;
  label: string;
  disabled?: boolean;
  icon?: ReactNode;
  trailing?: ReactNode;
  shortcut?: string;
  separatorBefore?: boolean;
};
export type MenuItem = Base & { onSelect: () => void };
export type MenuEntry =
  | MenuItem
  | (Base & { items: readonly MenuEntry[] })
  | (Base & { href: string });
export type MenuProps = {
  context?: boolean;
  label: string;
  items: readonly MenuEntry[];
  horizontal?: boolean;
  onGroupChange?: (id?: string) => void;
  onClose?: () => void;
};
export function Menu(props: MenuProps) {
  return <Level {...props} />;
}

function Level({
  context,
  items,
  label,
  horizontal = false,
  onGroupChange,
  onClose,
  back,
  fromEnd = false,
  id,
}: MenuProps & { back?: () => void; fromEnd?: boolean; id?: string }) {
  const [active, setActive] = useState<string>(),
    [group, updateGroup] = useState<string>();
  function setGroup(id?: string) {
    if (group !== id) {
      updateGroup(id);
      onGroupChange?.(id);
    }
  }
  const root = useRef<HTMLDivElement>(null),
    prefix = useId(),
    end = useRef(false);
  const enabled = items.filter((i) => !i.disabled);
  const current = enabled.find((i) => i.id === active) ?? enabled[0];
  function nodes() {
    return Array.from(
      root.current?.querySelectorAll<HTMLElement>(
        ':scope > [role=none] > [role=menuitem]:not(:disabled)',
      ) ?? [],
    );
  }
  useEffect(() => {
    if (id) {
      const options = nodes();
      options[fromEnd ? options.length - 1 : 0]?.focus();
    }
  }, [id, fromEnd]);
  function collapse() {
    nodes()[enabled.findIndex((i) => i.id === group)]?.focus();
    setGroup(undefined);
  }
  return (
    <div
      id={id}
      role={horizontal ? 'menubar' : 'menu'}
      className={
        context
          ? 'neu-context-menu'
          : horizontal
            ? 'neu-menubar__list'
            : 'neu-menu__list'
      }
      aria-label={label}
      ref={root}
      onBlur={(e) => {
        if (!e.currentTarget.contains(e.relatedTarget)) setGroup(undefined);
      }}
      onKeyDown={(e) => {
        if (
          (e.target as HTMLElement).closest('[role=menu],[role=menubar]') !==
            root.current ||
          e.metaKey ||
          e.altKey ||
          e.ctrlKey
        )
          return;
        const list = nodes(),
          i = list.indexOf(e.target as HTMLElement),
          item = enabled[i];
        if (!item) return;
        const rtl = getComputedStyle(e.currentTarget).direction === 'rtl',
          forward = rtl ? 'ArrowLeft' : 'ArrowRight',
          reverse = rtl ? 'ArrowRight' : 'ArrowLeft';
        const next = horizontal ? forward : 'ArrowDown',
          prev = horizontal ? reverse : 'ArrowUp';
        const key = e.key;
        if (key === 'Escape' || (!horizontal && key === reverse && back)) {
          e.preventDefault();
          e.stopPropagation();
          (back ?? onClose)?.();
          return;
        }
        if (
          'items' in item &&
          (horizontal
            ? ['ArrowDown', 'ArrowUp'].includes(key)
            : key === forward)
        ) {
          e.preventDefault();
          end.current = key === 'ArrowUp';
          setGroup(item.id);
          return;
        }
        let index = -1;
        if (key === 'Home') index = 0;
        else if (key === 'End') index = list.length - 1;
        else if (key === next || key === prev)
          index = (i + (key === next ? 1 : -1) + list.length) % list.length;
        else if (key.length === 1 && key.trim())
          index = enabled.findIndex((_, j) =>
            enabled[(i + 1 + j) % list.length]?.label
              .toLocaleLowerCase()
              .startsWith(key.toLocaleLowerCase()),
          );
        else return;
        if (index >= 0) {
          e.preventDefault();
          list[
            key.length === 1 ? (i + 1 + index) % list.length : index
          ]?.focus();
        }
      }}
    >
      {items.map((item, index) => {
        const open = group === item.id,
          childId = prefix + '-' + index;
        const common = {
          role: 'menuitem',
          className: context
            ? 'neu-context-menu__item'
            : horizontal
              ? 'neu-menubar__item'
              : 'neu-menu__item',
          onFocus: () => {
            setActive(item.id);
            if (!open) setGroup(undefined);
          },
          tabIndex: !back && item === current ? 0 : -1,
        };
        const content = (
          <>
            {item.icon && (
              <span
                className={
                  context ? 'neu-context-menu__icon' : 'neu-menu__icon'
                }
                aria-hidden="true"
              >
                {item.icon}
              </span>
            )}
            <span className="neu-menu__label">{item.label}</span>
            {item.shortcut && (
              <kbd className="neu-menu__shortcut">{item.shortcut}</kbd>
            )}
            {item.trailing}
          </>
        );
        function finish() {
          if (group) collapse();
          onClose?.();
        }
        return (
          <Fragment key={item.id}>
            {item.separatorBefore && (
              <div
                role="separator"
                aria-orientation={horizontal ? 'vertical' : 'horizontal'}
                className={
                  context
                    ? 'neu-context-menu__separator'
                    : horizontal
                      ? 'neu-menubar__separator'
                      : 'neu-menu__separator'
                }
              />
            )}
            <div role="none" className="neu-menu__branch">
              {'href' in item && !item.disabled ? (
                <a {...common} href={item.href} onClick={finish}>
                  {content}
                </a>
              ) : (
                <button
                  type="button"
                  {...common}
                  disabled={item.disabled}
                  aria-haspopup={'items' in item ? 'menu' : undefined}
                  aria-expanded={'items' in item ? open : undefined}
                  aria-controls={open ? childId : undefined}
                  onClick={() => {
                    if ('items' in item) {
                      end.current = false;
                      setGroup(open ? undefined : item.id);
                    } else if ('onSelect' in item) {
                      item.onSelect();
                      finish();
                    }
                  }}
                >
                  {content}
                  {'items' in item && !horizontal && (
                    <span className="neu-menu__arrow">
                      <Icon name="down" />
                    </span>
                  )}
                </button>
              )}
              {'items' in item && open && (
                <Level
                  id={childId}
                  items={item.items}
                  label={item.label}
                  fromEnd={end.current}
                  back={collapse}
                  onClose={finish}
                />
              )}
            </div>
          </Fragment>
        );
      })}
    </div>
  );
}
