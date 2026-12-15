'use client';
import { useMemo } from 'react';
import { useOptionWindow } from './option-window.js';
import { useLayoutEffect, useState, useRef } from 'react';
import { Icon } from './icons.js';
import type { Branch } from './tree-select.js';
export type TreeMove = {
  node: Branch;
  target: Branch;
  position: 'before' | 'after' | 'inside';
};
export type TreeProps = {
  label: string;
  indentSize?: number;
  invalidTreeLabel?: string;
  onExpand?: (node: Branch) => void;
  expandLabel?: string;
  collapseLabel?: string;
  virtualScroll?: boolean;
  itemSize?: number;
  visibleRows?: number;
  onMove?: (move: TreeMove) => void;
  moveLabel?: string;
  pendingKeys?: readonly string[];
  failedKeys?: readonly string[];
  onRetry?: (node: Branch) => void;
  retryLabel?: string;

  renderNode?: (node: Branch) => React.ReactNode;
  nodes: readonly Branch[];
  emptyLabel?: string;
  onSelect?: (node: Branch) => void;
  selected?: string;
  selectionMode?: 'none' | 'single' | 'multiple' | 'checkbox';
  checked?: readonly string[];
  onCheckedChange?: (values: string[]) => void;
  defaultSelected?: string;
  defaultExpanded?: readonly string[];
};
export function Tree({
  renderNode: renderLabel,
  label,
  indentSize = 18,
  invalidTreeLabel = 'Invalid tree data',
  onExpand,
  expandLabel = 'Expand',
  collapseLabel = 'Collapse',
  virtualScroll = false,
  itemSize = 40,
  visibleRows = 6,
  onMove,
  moveLabel = 'Move',
  pendingKeys = [],
  failedKeys = [],
  onRetry,
  retryLabel = 'Retry',
  nodes,
  emptyLabel = 'No results',
  onSelect,
  selected,
  checked: controlled,
  selectionMode = controlled ? 'checkbox' : 'single',
  onCheckedChange,
  defaultSelected,
  defaultExpanded = [],
}: TreeProps) {
  const [pendingSelection, updateSelection] = useState<string[]>([]);
  const showCheckbox = selectionMode === 'checkbox';
  const checked =
    showCheckbox || selectionMode === 'multiple'
      ? (controlled ?? pendingSelection)
      : undefined;
  const [expanded, expand] = useState(() => new Set(defaultExpanded));
  const [local, choose] = useState(defaultSelected);
  const [active, focus] = useState<string>();
  const refs = useRef(new Map<string, HTMLDivElement>());
  type Row = {
    node: Branch;
    parent?: Branch;
    level: number;
    size: number;
    pos: number;
  };
  const { rows, indices, byValue, invalid } = useMemo(() => {
    const rows: Row[] = [],
      seen = new Set<string>();
    let invalid = false;
    function walk(list: readonly Branch[], level = 1, parent?: Branch) {
      list.forEach((node, i) => {
        if (seen.has(node.value)) {
          invalid = true;
          return;
        }
        seen.add(node.value);
        rows.push({ node, level, parent, size: list.length, pos: i + 1 });
        if (node.children && expanded.has(node.value))
          walk(node.children, level + 1, node);
      });
    }
    walk(nodes);
    return {
      rows,
      invalid,
      indices: new Map(rows.map((r, i) => [r.node, i])),
      byValue: new Map(rows.map((r) => [r.node.value, r.node])),
    };
  }, [nodes, expanded]);
  const current =
    (active != null ? byValue.get(active) : undefined) ??
    byValue.get(selected ?? local ?? '') ??
    nodes[0];
  function toggle(node: Branch) {
    if (!expanded.has(node.value)) onExpand?.(node);
    expand((prev) => {
      const next = new Set(prev);
      if (next.has(node.value)) next.delete(node.value);
      else next.add(node.value);
      return next;
    });
  }
  function select(node: Branch) {
    if (node.disabled || selectionMode === 'none') return;
    if (checked) {
      const next = checked.includes(node.value)
        ? checked.filter((k) => k !== node.value)
        : [...checked, node.value];
      if (!controlled) updateSelection(next);
      onCheckedChange?.(next);
    } else choose(node.value);
    onSelect?.(node);
  }

  const virtual = virtualScroll && !onMove;

  const win = useOptionWindow<HTMLDivElement>(
    virtual,
    rows.length,
    current ? (indices.get(current) ?? -1) : -1,
    Number.isFinite(visibleRows) ? Math.max(1, Math.floor(visibleRows)) : 6,
    Number.isFinite(itemSize) && itemSize > 0 ? itemSize : 40,
  );
  const [dragged, drag] = useState<Branch>();
  const requested = useRef<string | null>(null);
  function go(target: Branch) {
    requested.current = target.value;
    focus(target.value);
    refs.current.get(target.value)?.focus();
  }
  useLayoutEffect(() => {
    const key = requested.current;
    if (key && refs.current.has(key)) {
      requested.current = null;
      refs.current.get(key)?.focus();
    }
  });
  function canPlace(target: Branch) {
    if (!dragged || target.disabled) return false;
    let cursor: Branch | undefined = target;
    while (cursor) {
      if (cursor === dragged) return false;
      cursor = rows[indices.get(cursor)!]?.parent;
    }
    return true;
  }
  function renderNode(index: number): React.ReactNode {
    const { node, parent, level, size, pos } = rows[index]!;
    const open = expanded.has(node.value),
      pending = pendingKeys.includes(node.value),
      failed = failedKeys.includes(node.value),
      branch = !!node.children?.length || node.hasChildren || pending || failed,
      marked = checked
        ? checked.includes(node.value)
        : (selected ?? local) === node.value;
    return (
      <div
        aria-busy={pending || undefined}
        data-neu-tree-index={index}
        style={win.style(index)}
        key={node.value}
        role="treeitem"
        aria-expanded={branch ? open : undefined}
        aria-disabled={node.disabled}
        aria-checked={showCheckbox ? marked : undefined}
        aria-selected={
          showCheckbox || selectionMode === 'none' ? undefined : marked
        }
        aria-level={level}
        aria-setsize={size}
        aria-posinset={pos}
        className={
          virtual ? 'neu-tree__node neu-tree__node--flat' : 'neu-tree__node'
        }
        tabIndex={current === node ? 0 : -1}
        ref={(el) => {
          if (el) refs.current.set(node.value, el);
          else refs.current.delete(node.value);
        }}
        onFocus={(e) => {
          if (e.currentTarget === e.target) focus(node.value);
        }}
        onClick={(e) => {
          e.stopPropagation();
          e.currentTarget.focus();
          if (node.disabled) return;
          if (
            branch &&
            (!checked || (e.target as Element).closest('.neu-tree__toggle'))
          )
            toggle(node);
          if (
            checked &&
            branch &&
            (e.target as Element).closest('.neu-tree__toggle')
          )
            return;
          select(node);
        }}
        onKeyDown={(e) => {
          if (e.target !== e.currentTarget) return;
          e.stopPropagation();
          const rtl = getComputedStyle(e.currentTarget).direction === 'rtl';
          let target: Branch | undefined;
          switch (e.key) {
            case 'ArrowDown':
              target = rows[index + 1]?.node;
              break;
            case 'ArrowUp':
              target = rows[index - 1]?.node;
              break;
            case 'Home':
              target = nodes[0];
              break;
            case 'End':
              target = rows.at(-1)?.node;
              break;
            case rtl ? 'ArrowLeft' : 'ArrowRight':
              if (branch) {
                if (!open && !node.disabled) toggle(node);
                else target = node.children?.[0];
              }
              break;
            case rtl ? 'ArrowRight' : 'ArrowLeft':
              if (branch && open && !node.disabled) toggle(node);
              else target = parent;
              break;
            case ' ':
            case 'Enter':
              select(node);
              break;
            default:
              return;
          }
          e.preventDefault();
          if (target) go(target);
        }}
      >
        {onMove &&
          (['before', 'after', 'inside'] as const).map((position) => (
            <span
              key={position}
              className={'neu-tree__drop neu-tree__drop--' + position}
              onDragOver={(e) => {
                if (canPlace(node)) {
                  e.preventDefault();
                  e.currentTarget.dataset.neuDropState = 'hover';
                }
              }}
              onDragLeave={(e) => {
                delete e.currentTarget.dataset.neuDropState;
              }}
              onDrop={(e) => {
                delete e.currentTarget.dataset.neuDropState;
                e.preventDefault();
                if (dragged && canPlace(node))
                  onMove({ node: dragged, target: node, position });
                drag(undefined);
              }}
            />
          ))}
        <div
          className={[
            'neu-tree__row',
            marked &&
              !showCheckbox &&
              selectionMode !== 'none' &&
              'neu-tree__row--selected',
            node.disabled && 'neu-tree__row--disabled',
          ]
            .filter(Boolean)
            .join(' ')}
          style={{
            paddingInlineStart:
              6 +
              (level - 1) *
                (Number.isFinite(indentSize) ? Math.max(0, indentSize) : 18),
          }}
        >
          {branch ? (
            <button
              type="button"
              className={
                'neu-tree__toggle' + (open ? ' neu-tree__toggle--open' : '')
              }
              disabled={pending || node.disabled}
              tabIndex={-1}
              aria-expanded={open}
              aria-label={open ? collapseLabel : expandLabel}
              onClick={(e) => {
                e.stopPropagation();
                go(node);
                toggle(node);
              }}
            >
              {pending ? (
                <span className="neu-tree__spinner" aria-hidden="true" />
              ) : (
                <svg
                  width="16"
                  height="16"
                  viewBox="0 0 20 20"
                  fill="none"
                  aria-hidden="true"
                >
                  <path d="m7 5 6 5-6 5" />
                </svg>
              )}
            </button>
          ) : (
            <span
              className="neu-tree__toggle neu-tree__toggle--placeholder"
              aria-hidden="true"
            />
          )}
          {showCheckbox && (
            <span className="neu-tree__checkbox" aria-hidden="true">
              <span
                className={
                  'neu-checkbox__box' +
                  (marked ? ' neu-checkbox__box--checked' : '')
                }
              >
                <svg
                  className="neu-checkbox__check"
                  viewBox="0 0 12 10"
                  fill="none"
                  stroke="currentColor"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <path
                    className={
                      'neu-checkbox__check-mark' +
                      (marked ? ' neu-checkbox__check-mark--visible' : '')
                    }
                    strokeWidth={1.8}
                    d="M1 5L4.5 8.5L11 1"
                  />
                </svg>
              </span>
            </span>
          )}
          <span className="neu-tree__content">
            <span className="neu-tree__main">
              <span className="neu-tree__label">
                {renderLabel?.(node) ?? node.label}
              </span>
              {node.badge != null && (
                <span className="neu-tree__badge">{node.badge}</span>
              )}
            </span>
            {node.description && (
              <span className="neu-tree__description">{node.description}</span>
            )}
          </span>
          {failed && onRetry && (
            <button
              type="button"
              className="neu-tree__retry"
              aria-label={retryLabel + ' ' + node.label}
              disabled={pending || node.disabled}
              onClick={(e) => {
                e.stopPropagation();
                go(node);
                onRetry(node);
              }}
            >
              {retryLabel}
            </button>
          )}
          {onMove && (
            <button
              type="button"
              className="neu-tree__drag-handle"
              aria-label={moveLabel + ' ' + node.label}
              disabled={node.disabled}
              draggable={!node.disabled}
              onClick={(e) => e.stopPropagation()}
              onDragStart={(e) => {
                e.dataTransfer.setData('text/plain', node.value);
                drag(node);
              }}
              onDragEnd={() => drag(undefined)}
              onKeyDown={(e) => {
                const delta =
                  e.key === 'ArrowDown' ? 1 : e.key === 'ArrowUp' ? -1 : 0;
                if (!delta) return;
                e.preventDefault();
                const target = (parent?.children ?? nodes)[pos - 1 + delta];
                if (target && !target.disabled) {
                  onMove({
                    node,
                    target,
                    position: delta > 0 ? 'after' : 'before',
                  });
                  go(node);
                }
              }}
            >
              <Icon name="drag-handle" />
            </button>
          )}
        </div>
        {!virtual && open && !!node.children?.length && (
          <div className="neu-tree__group" role="group">
            {node.children.map((child) => renderNode(indices.get(child)!))}
          </div>
        )}
      </div>
    );
  }
  return (
    <div className={dragged ? 'neu-tree neu-tree--dragging' : 'neu-tree'}>
      {invalid ? (
        <div role="alert">{invalidTreeLabel}</div>
      ) : !rows.length ? (
        <div className="neu-tree__empty" role="status">
          {emptyLabel}
        </div>
      ) : (
        <div
          {...win.viewport}
          className={
            'neu-tree__list neu-tree__list--root' +
            (virtual ? ' neu-tree__virtual' : '')
          }
          role="tree"
          aria-multiselectable={checked ? true : undefined}
          aria-label={label}
        >
          {virtual ? (
            <>
              <div aria-hidden="true" style={{ height: win.top }} />
              {win.rows.map(renderNode)}
              <div aria-hidden="true" style={{ height: win.bottom }} />
            </>
          ) : (
            nodes.map((node) => renderNode(indices.get(node)!))
          )}
        </div>
      )}
    </div>
  );
}
