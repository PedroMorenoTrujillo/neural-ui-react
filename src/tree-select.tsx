'use client';
import { useMemo } from 'react';
import { useOptionWindow } from './option-window.js';
import { useState, useRef, useId, useEffect } from 'react';
import { Icon } from './icons.js';
import { useValue } from './use-value.js';
import { cx } from './shared.js';
import type { SelectProps } from './select.js';
export type Branch = {
  hasChildren?: boolean;
  badge?: string | number;
  description?: string;
  label: string;
  value: string;
  disabled?: boolean;
  children?: readonly Branch[];
};
export type TreeSelectProps = Omit<
  SelectProps,
  'options' | 'multiple' | 'slots'
> & {
  nodes: readonly Branch[];
  slots?: {
    option?: (node: Branch) => React.ReactNode;
    selected?: (node: Branch) => React.ReactNode;
    empty?: React.ReactNode;
  };
  multiple?: boolean;
  propagateSelection?: boolean;
  selectedKeys?: readonly string[];
  defaultSelectedKeys?: readonly string[];
  onSelectedKeysChange?: (values: readonly string[]) => void;
  virtualScroll?: boolean;
  header?: React.ReactNode;
  footer?: React.ReactNode;
  clearable?: boolean;
  clearLabel?: string;
  searchable?: boolean;
  searchPlaceholder?: string;
  emptyLabel?: string;
  expandedKeys?: readonly string[];
  defaultExpandedKeys?: readonly string[];
  onExpandedKeysChange?: (keys: readonly string[]) => void;
};
type Row = { node: Branch; parent?: string; depth: number };
function flatten(nodes: readonly Branch[], parent?: string, depth = 1): Row[] {
  return nodes.flatMap((node) => [
    { node, parent, depth },
    ...flatten(node.children ?? [], node.value, depth + 1),
  ]);
}
export function TreeSelect({
  slots,
  nodes,
  multiple = false,
  propagateSelection = false,
  selectedKeys,
  defaultSelectedKeys,
  onSelectedKeysChange,
  label,
  placeholder,
  clearable,
  clearLabel = 'Clear',
  emptyLabel = 'No results',
  searchable,
  searchPlaceholder = 'Search',
  expandedKeys,
  defaultExpandedKeys,
  onExpandedKeysChange,
  disabled,
  readOnly,
  required,
  name,
  id,
  className,
  error,
  hint,
  virtualScroll = false,
  header,
  footer,
  ...state
}: TreeSelectProps) {
  const uid = useId(),
    panel = uid + '-tree',
    trigger = useRef<HTMLButtonElement>(null);
  const [value, set] = useValue(state, ''),
    [open, show] = useState(false),
    [active, move] = useState(''),
    [query, filter] = useState('');
  const [keys, update] = useValue<readonly string[]>(
    {
      value: selectedKeys,
      defaultValue: defaultSelectedKeys,
      onValueChange: onSelectedKeysChange,
    },
    [],
  );
  const selectedSet = useMemo(
    () => new Set(multiple ? keys : [value]),
    [multiple, keys, value],
  );
  const all = useMemo(() => flatten(nodes), [nodes]),
    selected = useMemo(
      () => all.find((x) => selectedSet.has(x.node.value))?.node,
      [all, selectedSet],
    );
  const [expanded, expand] = useValue<readonly string[]>(
    {
      value: expandedKeys,
      defaultValue: defaultExpandedKeys,
      onValueChange: onExpandedKeysChange,
    },
    useMemo(
      () => all.filter((x) => x.node.children?.length).map((x) => x.node.value),
      [all],
    ),
  );
  const { rows, visible, enabled } = useMemo(() => {
    const visible = new Set<string>(),
      expandedSet = new Set(expanded),
      term = query.toLocaleLowerCase();
    const rows = all.filter(({ node, parent }) => {
      if (query) return node.label.toLocaleLowerCase().includes(term);
      if (parent && (!expandedSet.has(parent) || !visible.has(parent)))
        return false;
      visible.add(node.value);
      return true;
    });
    return { visible, rows, enabled: rows.filter((x) => !x.node.disabled) };
  }, [all, query, expanded]);
  const focus = enabled.find((x) => x.node.value === active) ?? enabled[0],
    position = focus ? enabled.indexOf(focus) : -1;
  const windowed = useOptionWindow<HTMLDivElement>(
    open && virtualScroll,
    rows.length,
    focus ? rows.indexOf(focus) : -1,
  );
  const activeId =
    open && focus ? panel + '-' + rows.indexOf(focus) : undefined;
  useEffect(() => {
    if (activeId)
      document.getElementById(activeId)?.scrollIntoView({ block: 'nearest' });
  }, [activeId]);
  function close() {
    filter('');
    show(false);
  }
  function start(last = false) {
    if (disabled || readOnly) return;
    move(
      (selected && !selected.disabled && visible.has(selected.value)
        ? selected.value
        : undefined) ??
        enabled[last ? enabled.length - 1 : 0]?.node.value ??
        '',
    );
    show(true);
  }
  function choose(node: Branch) {
    if (node.disabled || disabled || readOnly) return;
    if (multiple) {
      const next = new Set(keys),
        remove = next.has(node.value);
      function visit(item: Branch) {
        if (item.disabled) return;
        if (remove) next.delete(item.value);
        else next.add(item.value);
        if (propagateSelection) item.children?.forEach(visit);
      }
      visit(node);
      if (propagateSelection) {
        for (let i = all.length - 1; i >= 0; i--) {
          const parent = all[i]!.node,
            children = parent.children?.filter((child) => !child.disabled);
          if (!parent.disabled && children?.length) {
            if (children.every((child) => next.has(child.value)))
              next.add(parent.value);
            else next.delete(parent.value);
          }
        }
      }
      update(Array.from(next));
      move(node.value);
      return;
    }
    set(node.value);
    close();
    trigger.current?.focus();
  }
  function toggle(v: string) {
    expand(
      expanded.includes(v) ? expanded.filter((x) => x !== v) : [...expanded, v],
    );
  }
  return (
    <div
      className={cx('neu-tree-select', className)}
      onBlur={(e) => {
        if (!e.currentTarget.contains(e.relatedTarget)) close();
      }}
      onKeyDown={(e) => {
        if (
          e.nativeEvent.isComposing ||
          e.altKey ||
          e.ctrlKey ||
          e.metaKey ||
          disabled ||
          readOnly
        )
          return;
        const k = e.key;
        if (k === 'Escape' && open) {
          e.preventDefault();
          e.stopPropagation();
          close();
          trigger.current?.focus();
          return;
        }
        if (
          e.target !== trigger.current &&
          !(e.target instanceof HTMLInputElement)
        )
          return;
        if (k === 'ArrowDown' || k === 'ArrowUp') {
          e.preventDefault();
          if (!open) start(k === 'ArrowUp');
          else if (enabled.length)
            move(
              enabled[
                (position + enabled.length + (k === 'ArrowDown' ? 1 : -1)) %
                  enabled.length
              ]!.node.value,
            );
          return;
        }
        if (!open || !focus) return;
        if (k === 'Enter' || (k === ' ' && e.target === trigger.current)) {
          e.preventDefault();
          choose(focus.node);
          return;
        }
        if (e.target !== trigger.current) return;
        const rtl = getComputedStyle(e.currentTarget).direction === 'rtl',
          forward = rtl ? 'ArrowLeft' : 'ArrowRight',
          back = rtl ? 'ArrowRight' : 'ArrowLeft';
        if (![forward, back, 'Home', 'End'].includes(k)) return;
        e.preventDefault();
        const v = focus.node.value;
        if (k === 'Home' || k === 'End')
          move(enabled[k === 'Home' ? 0 : enabled.length - 1]!.node.value);
        else if (
          k === forward &&
          (focus.node.children?.length || focus.node.hasChildren)
        ) {
          if (!expanded.includes(v)) toggle(v);
          else move(enabled.find((x) => x.parent === v)?.node.value ?? v);
        } else if (k === back) {
          if (
            expanded.includes(v) &&
            (focus.node.children?.length || focus.node.hasChildren)
          )
            toggle(v);
          else if (focus.parent) move(focus.parent);
        }
      }}
    >
      <label
        htmlFor={id ?? uid}
        className="neu-tree-select__label"
        id={uid + '-label'}
      >
        {label}
      </label>
      <div className="neu-tree-select__trigger-wrap">
        <button
          type="button"
          ref={trigger}
          id={id ?? uid}
          className="neu-tree-select__trigger"
          role="combobox"
          aria-labelledby={uid + '-label'}
          aria-expanded={open}
          aria-haspopup="tree"
          aria-controls={open ? panel : undefined}
          aria-activedescendant={activeId}
          disabled={disabled}
          aria-readonly={readOnly}
          aria-required={required}
          aria-invalid={!!error}
          aria-describedby={
            error ? uid + '-error' : hint ? uid + '-hint' : undefined
          }
          onClick={() => (open ? close() : start())}
        >
          <span
            className={cx(
              'neu-tree-select__value',
              !(multiple ? keys.length : selected) &&
                'neu-tree-select__placeholder',
            )}
          >
            {(multiple
              ? all
                  .filter(({ node }) => selectedSet.has(node.value))
                  .map(({ node }) => node.label)
                  .join(', ') || undefined
              : selected &&
                (slots?.selected?.(selected) ?? selected.label)) ?? (
              <span className="neu-tree-select__placeholder">
                {placeholder}
              </span>
            )}
          </span>
          <span
            className={cx(
              'neu-tree-select__chevron',
              open && 'neu-tree-select__chevron--open',
            )}
          >
            <svg
              width="16"
              height="16"
              aria-hidden="true"
              viewBox="0 0 24 24"
              fill="none"
            >
              <path d="m6 9 6 6 6-6" />
            </svg>
          </span>
        </button>
        {clearable &&
          (multiple ? keys.length > 0 : value) &&
          !disabled &&
          !readOnly && (
            <button
              type="button"
              className="neu-tree-select__clear"
              aria-label={clearLabel}
              onClick={() => {
                if (multiple) update([]);
                else set('');
                close();
                trigger.current?.focus();
              }}
            >
              <Icon name="close" />
            </button>
          )}
      </div>
      {name &&
        (multiple ? keys : [value]).map((v) => (
          <input
            key={v}
            type="hidden"
            name={name}
            value={v}
            disabled={disabled}
          />
        ))}
      {open && (
        <div className="neu-tree-select__panel">
          {header != null && (
            <div className="neu-tree-select__header">{header}</div>
          )}
          {searchable && (
            <input
              type="search"
              aria-label={searchPlaceholder}
              placeholder={searchPlaceholder}
              aria-controls={panel}
              aria-activedescendant={activeId}
              className="neu-tree-select__search"
              value={query}
              onChange={(e) => {
                filter(e.target.value);
                move('');
              }}
            />
          )}
          <div className="neu-tree-select__viewport" {...windowed.viewport}>
            <div
              className="neu-tree-select__tree"
              style={virtualScroll ? { gap: 0 } : undefined}
              role="tree"
              aria-multiselectable={multiple || undefined}
              aria-label={label}
              id={panel}
            >
              {windowed.top > 0 && (
                <div
                  className="neu-tree-select__virtual-spacer"
                  aria-hidden="true"
                  style={{ height: windowed.top }}
                />
              )}
              {windowed.rows.map((i) => {
                const { node, depth } = rows[i]!;
                return (
                  <div
                    key={node.value}
                    id={panel + '-' + i}
                    role="treeitem"
                    aria-level={query ? 1 : depth}
                    aria-selected={selectedSet.has(node.value)}
                    aria-disabled={node.disabled}
                    aria-expanded={
                      !query && (node.children?.length || node.hasChildren)
                        ? expanded.includes(node.value)
                        : undefined
                    }
                    className={cx(
                      'neu-tree-select__node',
                      selectedSet.has(node.value) &&
                        'neu-tree-select__node--selected',
                    )}
                    style={{
                      ...windowed.style(i),
                      paddingInlineStart: 12 + (query ? 0 : depth - 1) * 18,
                      outline:
                        focus?.node === node
                          ? '2px solid var(--neu-primary)'
                          : undefined,
                    }}
                    onMouseDown={(e) => e.preventDefault()}
                    onClick={() => choose(node)}
                  >
                    {!query &&
                      !!(node.children?.length || node.hasChildren) && (
                        <span
                          className="neu-tree-select__twisty"
                          aria-hidden="true"
                          onClick={(e) => {
                            e.stopPropagation();
                            if (!node.disabled) toggle(node.value);
                          }}
                        >
                          {expanded.includes(node.value) ? '−' : '+'}
                        </span>
                      )}
                    {slots?.option?.(node) ?? node.label}
                  </div>
                );
              })}
              {windowed.bottom > 0 && (
                <div
                  className="neu-tree-select__virtual-spacer"
                  aria-hidden="true"
                  style={{ height: windowed.bottom }}
                />
              )}
            </div>
          </div>
          {!rows.length && (
            <p className="neu-tree-select__empty" role="status">
              {slots?.empty ?? emptyLabel}
            </p>
          )}
          {footer != null && (
            <div className="neu-tree-select__footer">{footer}</div>
          )}
        </div>
      )}
      {hint && !error && (
        <span id={uid + '-hint'} className="neu-tree-select__hint">
          {hint}
        </span>
      )}
      {error && (
        <span role="alert" id={uid + '-error'}>
          {error}
        </span>
      )}
    </div>
  );
}
