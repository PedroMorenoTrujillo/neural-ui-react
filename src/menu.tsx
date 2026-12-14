'use client';
import {
  Fragment,
  type ReactNode,
  useId,
  useState,
  useRef,
  useEffect,
} from 'react';
import { Badge } from './badge.js';
type Base = {
  id: string;
  label: string;
  disabled?: boolean;
  icon?: ReactNode;
  content?: ReactNode;
  trailing?: ReactNode;
  shortcut?: string;
  badge?: string | number;
  separatorBefore?: boolean;
};
export type MenuItem = Base & { onSelect: () => void };
export type MenuEntry =
  | MenuItem
  | (Base & { items: readonly MenuEntry[] })
  | (Base & { href: string });
export type MenuProps = {
  context?: boolean;
  emptyLabel?: string;
  label: string;
  items: readonly MenuEntry[];
  horizontal?: boolean;
  tiered?: boolean;
  split?: boolean;
  expandedId?: string | null;
  defaultExpandedPath?: readonly string[];
  onGroupChange?: (id?: string) => void;
  onClose?: () => void;
};
export function Menu(props: MenuProps) {
  return <Level {...props} />;
}

function Level({
  context,
  emptyLabel,
  items,
  label,
  horizontal = false,
  tiered = false,
  split = false,
  expandedId,
  defaultExpandedPath,
  focusOnOpen = true,
  onGroupChange,
  onClose,
  back,
  fromEnd = false,
  id,
}: MenuProps & {
  back?: () => void;
  fromEnd?: boolean;
  focusOnOpen?: boolean;
  id?: string;
}) {
  const [active, setActive] = useState<string>(),
    [localGroup, updateGroup] = useState(defaultExpandedPath?.[0]);
  const [openedByUser, markOpened] = useState(false);
  const group =
    expandedId === undefined ? localGroup : (expandedId ?? undefined);
  function setGroup(id?: string) {
    if (group !== id) {
      markOpened(true);
      if (expandedId === undefined) updateGroup(id);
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
    if (id && focusOnOpen) {
      const options = nodes();
      options[fromEnd ? options.length - 1 : 0]?.focus();
    }
  }, [id, fromEnd, focusOnOpen]);
  function collapse() {
    nodes()[enabled.findIndex((i) => i.id === group)]?.focus();
    setGroup(undefined);
  }
  return (
    <div
      id={id}
      role={!items.length ? 'status' : horizontal ? 'menubar' : 'menu'}
      className={
        split
          ? 'neu-split-button__dropdown'
          : context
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
          if (group === item.id) {
            const child = document.getElementById(
              list[i]?.getAttribute('aria-controls') ?? '',
            );
            child
              ?.querySelector<HTMLElement>('[role=menuitem]:not(:disabled)')
              ?.focus();
          } else setGroup(item.id);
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
      {!items.length && emptyLabel && (
        <span
          style={{
            position: 'absolute',
            inlineSize: 1,
            blockSize: 1,
            overflow: 'hidden',
            clipPath: 'inset(50%)',
          }}
        >
          {emptyLabel}
        </span>
      )}
      {items.map((item, index) => {
        const open = group === item.id,
          childId = prefix + '-' + index;
        const common = {
          role: 'menuitem',
          className: split
            ? 'neu-split-button__dropdown-item' +
              (item.disabled
                ? ' neu-split-button__dropdown-item--disabled'
                : '')
            : context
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
        const content =
          item.content != null ? (
            <span className="neu-menu__custom-content">{item.content}</span>
          ) : (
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
              {split ? (
                item.label
              ) : (
                <span className="neu-menu__label">{item.label}</span>
              )}
              {item.badge != null && <Badge size="sm">{item.badge}</Badge>}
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
                  split
                    ? 'neu-split-button__dropdown-sep'
                    : context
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
                    <svg
                      className={
                        tiered
                          ? 'neu-tiered-menu__chevron'
                          : 'neu-menu__chevron'
                      }
                      aria-hidden="true"
                      width="1em"
                      height="1em"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    >
                      <polyline points="9 6 15 12 9 18" />
                    </svg>
                  )}
                </button>
              )}
              {'items' in item && open && (
                <div
                  role="none"
                  className={
                    horizontal || tiered || context
                      ? 'neu-tiered-menu__panel'
                      : 'neu-menu__child'
                  }
                >
                  <Level
                    tiered={horizontal || tiered || context}
                    id={childId}
                    items={item.items}
                    label={item.label}
                    fromEnd={end.current}
                    focusOnOpen={openedByUser}
                    defaultExpandedPath={
                      openedByUser ? undefined : defaultExpandedPath?.slice(1)
                    }
                    emptyLabel={emptyLabel}
                    back={collapse}
                    onClose={finish}
                  />
                </div>
              )}
            </div>
          </Fragment>
        );
      })}
    </div>
  );
}
