'use client';
import { useId, useState, useRef, useEffect } from 'react';
import { Icon } from './icons.js';
import type { Option } from './select.js';
import { useValue } from './use-value.js';
import type { State } from './shared.js';
export type CascadeSelectProps = State<readonly [string, string]> & {
  groups: readonly (Option & { options: readonly Option[] })[];
  labels: [string, string];
  breadcrumbLabel?: string;
  rootLabel?: string;
  required?: boolean;
  invalid?: boolean;
  label?: string;
  placeholder?: string;
  disabled?: boolean;
  readOnly?: boolean;
  backLabel?: string;
  clearable?: boolean;
  clearLabel?: string;
  emptyLabel?: string;
  slots?: {
    option?: (item: Option) => React.ReactNode;
    selected?: (item: Option, group: Option) => React.ReactNode;
    header?: React.ReactNode;
    footer?: React.ReactNode;
    empty?: React.ReactNode;
  };
};
export function CascadeSelect({
  slots,
  groups,
  breadcrumbLabel,
  rootLabel,
  required,
  invalid,
  labels,
  label = labels.join(' / '),
  placeholder = 'Select',
  disabled,
  readOnly,
  backLabel = 'Back',
  clearable = false,
  clearLabel = 'Clear',
  emptyLabel = 'No results',
  ...state
}: CascadeSelectProps) {
  const [[key, value], set] = useValue<readonly [string, string]>(state, [
    '',
    '',
  ]);
  const [parent, drill] = useState<string>(),
    [open, show] = useState(false),
    [active, move] = useState(0);
  const ref = useRef<HTMLButtonElement>(null),
    id = useId();
  const group = groups.find((g) => g.value === parent),
    chosen = groups.find((g) => g.value === key),
    picked = chosen?.options.find((x) => x.value === value);
  const list = (group?.options ?? groups).filter((x) => !x.disabled),
    focus = list[active] ? active : 0,
    expanded = open && !disabled && !readOnly;
  function close() {
    show(false);
    drill(undefined);
    move(0);
  }
  function back() {
    move(
      Math.max(
        0,
        groups.filter((g) => !g.disabled).findIndex((g) => g.value === parent),
      ),
    );
    drill(undefined);
    ref.current?.focus();
  }
  function choose(item: Option) {
    if (!group) {
      drill(item.value);
      move(0);
    } else {
      set([group.value, item.value]);
      close();
    }
    ref.current?.focus();
  }
  useEffect(() => {
    if (expanded)
      document
        .getElementById(id + '-' + focus)
        ?.scrollIntoView({ block: 'nearest' });
  }, [expanded, id, focus, parent]);
  return (
    <div
      className="neu-cascade-select"
      onBlur={(e) => {
        if (!e.currentTarget.contains(e.relatedTarget)) close();
      }}
    >
      <label className="neu-cascade-select__label" htmlFor={id}>
        {label}
      </label>
      <div className="neu-cascade-select__control">
        <button
          type="button"
          className={
            'neu-cascade-select__trigger' +
            (expanded ? ' neu-cascade-select__trigger--open' : '') +
            (picked && clearable
              ? ' neu-cascade-select__trigger--has-clear'
              : '')
          }
          id={id}
          role="combobox"
          aria-required={required}
          aria-invalid={invalid}
          ref={ref}
          aria-expanded={expanded}
          aria-controls={expanded ? id + '-list' : undefined}
          aria-readonly={readOnly}
          disabled={disabled}
          aria-activedescendant={
            expanded && list.length ? id + '-' + focus : undefined
          }
          onClick={() => {
            if (!readOnly) {
              if (expanded) close();
              else show(true);
            }
          }}
          onKeyDown={(e) => {
            if (readOnly) return;
            const rtl = getComputedStyle(e.currentTarget).direction === 'rtl';
            if (!expanded) {
              if (['ArrowDown', 'ArrowUp'].includes(e.key)) {
                e.preventDefault();
                show(true);
                move(e.key === 'ArrowDown' ? 0 : Math.max(0, list.length - 1));
              }
              return;
            }
            if (e.key === 'Tab') {
              close();
              return;
            }
            if (
              ![
                'ArrowDown',
                'ArrowUp',
                'ArrowLeft',
                'ArrowRight',
                'Escape',
                'Backspace',
                'Home',
                'End',
                ' ',
                'Enter',
              ].includes(e.key)
            )
              return;
            e.preventDefault();
            e.stopPropagation();
            if (e.key === 'Escape') close();
            else if (
              e.key === 'Backspace' ||
              e.key === (rtl ? 'ArrowRight' : 'ArrowLeft')
            ) {
              if (group) back();
              else close();
            } else if (list.length) {
              if (
                ['Enter', ' ', rtl ? 'ArrowLeft' : 'ArrowRight'].includes(e.key)
              )
                choose(list[focus]!);
              else
                move(
                  e.key === 'Home'
                    ? 0
                    : e.key === 'End'
                      ? list.length - 1
                      : (focus +
                          list.length +
                          (e.key === 'ArrowDown' ? 1 : -1)) %
                        list.length,
                );
            }
          }}
        >
          <span
            className={
              'neu-cascade-select__value' +
              (!picked ? ' neu-cascade-select__placeholder' : '')
            }
          >
            {picked
              ? (slots?.selected?.(picked, chosen!) ??
                chosen!.label + ' / ' + picked.label)
              : placeholder}
          </span>
          <svg
            className="neu-cascade-select__chevron"
            aria-hidden="true"
            focusable="false"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <polyline points="6 9 12 15 18 9" />
          </svg>
        </button>
        {picked && clearable && !disabled && !readOnly && (
          <button
            type="button"
            className="neu-cascade-select__clear"
            aria-label={clearLabel}
            onClick={() => {
              set(['', '']);
              close();
              ref.current?.focus();
            }}
          >
            ×
          </button>
        )}
        {expanded && (
          <div className="neu-cascade-select__panel">
            {slots?.header}
            {group && (
              <button
                type="button"
                className="neu-cascade-select__back"
                tabIndex={-1}
                aria-label={backLabel + ' ' + group.label}
                onMouseDown={(e) => e.preventDefault()}
                onClick={back}
              >
                <Icon name="previous" />
                {group.label}
              </button>
            )}
            <nav
              className="neu-cascade-select__breadcrumbs"
              aria-label={breadcrumbLabel || label}
            >
              <button
                type="button"
                tabIndex={-1}
                aria-current={!group ? 'page' : undefined}
                className={
                  'neu-cascade-select__breadcrumb' +
                  (!group ? ' neu-cascade-select__breadcrumb--active' : '')
                }
                onMouseDown={(e) => e.preventDefault()}
                onClick={back}
              >
                {rootLabel || labels[0]}
              </button>
              {group && (
                <>
                  <span
                    className="neu-cascade-select__separator"
                    aria-hidden="true"
                  >
                    /
                  </span>
                  <button
                    type="button"
                    tabIndex={-1}
                    className="neu-cascade-select__breadcrumb neu-cascade-select__breadcrumb--active"
                    aria-current="page"
                    onClick={() => ref.current?.focus()}
                  >
                    {group.label}
                  </button>
                </>
              )}
            </nav>
            <div className="neu-cascade-select__level-heading">
              {group ? labels[1] : labels[0]}
            </div>
            <div
              id={id + '-list'}
              role="listbox"
              aria-label={group ? labels[1] : labels[0]}
              className="neu-cascade-select__options"
            >
              {!list.length && (
                <div
                  className="neu-cascade-select__empty"
                  role="option"
                  aria-disabled="true"
                >
                  {slots?.empty ?? emptyLabel}
                </div>
              )}
              {list.map((x, i) => (
                <div
                  id={id + '-' + i}
                  key={x.value}
                  role="option"
                  className={
                    'neu-cascade-select__option' +
                    (i === focus ? ' neu-cascade-select__option--active' : '')
                  }
                  aria-selected={
                    group
                      ? key === parent && value === x.value
                      : key === x.value
                  }
                  onMouseDown={(e) => e.preventDefault()}
                  onClick={() => choose(x)}
                  onMouseMove={() => move(i)}
                >
                  <span className="neu-cascade-select__option-label">
                    {slots?.option?.(x) ?? x.label}
                  </span>
                  {!group && (
                    <span
                      className="neu-cascade-select__option-arrow"
                      aria-hidden="true"
                    >
                      →
                    </span>
                  )}
                </div>
              ))}
            </div>
            {slots?.footer}
          </div>
        )}
      </div>
    </div>
  );
}
