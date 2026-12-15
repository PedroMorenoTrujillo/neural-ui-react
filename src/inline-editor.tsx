'use client';
import { Icon } from './icons.js';
import { useState, useRef } from 'react';
import { Select, type Option } from './select.js';
import { useValue } from './use-value.js';
import { type State } from './shared.js';
export function InlineEditor({
  label,
  save = 'Save',
  cancel = 'Cancel',
  type = 'text',
  options = [],
  multiline = type === 'textarea',
  disabled,
  readOnly,
  required,
  invalid,
  startInEdit = false,
  placeholder,
  emptyLabel,
  editLabel,
  saveOnBlur = false,
  size = 'md',
  'aria-describedby': described,
  ...state
}: State<string> & {
  label: string;
  save?: string;
  cancel?: string;
  type?: 'text' | 'textarea' | 'date' | 'number' | 'select';
  options?: readonly Option[];
  multiline?: boolean;
  disabled?: boolean;
  readOnly?: boolean;
  required?: boolean;
  invalid?: boolean;
  startInEdit?: boolean;
  placeholder?: string;
  emptyLabel?: string;
  editLabel?: string;
  saveOnBlur?: boolean;
  size?: 'sm' | 'md' | 'lg';
  'aria-describedby'?: string;
}) {
  const restore = useRef(false);
  const [value, set] = useValue(state, ''),
    [draft, edit] = useState<string | null>(
      startInEdit && !disabled && !readOnly ? value : null,
    );
  const fields = {
    disabled,
    readOnly,
    required,
    placeholder,
    'aria-invalid': invalid,
    'aria-describedby': described,
  };
  const blocked = disabled || readOnly;
  return (
    <div className={'neu-inline-editor neu-inline-editor--' + size}>
      {draft === null ? (
        <button
          className="neu-inline-editor__display neu-button neu-button--ghost neu-button--md neu-button--neutral"
          type="button"
          disabled={disabled}
          aria-disabled={readOnly || undefined}
          aria-describedby={described}
          aria-label={
            editLabel
              ? editLabel + ' ' + (value || emptyLabel || label)
              : undefined
          }
          ref={(el) => {
            if (el && restore.current) {
              restore.current = false;
              el.focus();
            }
          }}
          onClick={() => {
            if (blocked) return;
            restore.current = true;
            edit(value);
          }}
        >
          <span className="neu-inline-editor__value">
            {value || emptyLabel || label}
          </span>
          {!readOnly && <Icon name="edit" size={14} />}
        </button>
      ) : (
        <form
          className="neu-inline-editor__edit"
          onBlur={(e) => {
            if (
              !saveOnBlur ||
              blocked ||
              e.currentTarget.contains(e.relatedTarget) ||
              !e.currentTarget.checkValidity()
            )
              return;
            restore.current = false;
            set(draft);
            edit(null);
          }}
          onSubmit={(e) => {
            e.preventDefault();
            e.stopPropagation();
            if (blocked) return;
            restore.current = true;
            set(draft);
            edit(null);
          }}
          onKeyDown={(e) => {
            if (e.nativeEvent.isComposing || e.defaultPrevented) return;
            if (e.key === 'Enter' && multiline && (e.ctrlKey || e.metaKey)) {
              e.preventDefault();
              e.currentTarget.requestSubmit();
            }
            if (e.key === 'Escape') {
              e.preventDefault();
              e.stopPropagation();
              restore.current = true;
              edit(null);
            }
          }}
        >
          {multiline ? (
            <textarea
              className="neu-inline-editor__field"
              {...fields}
              autoFocus={!startInEdit || restore.current}
              aria-label={label}
              value={draft}
              onChange={(e) => edit(e.target.value)}
            />
          ) : type === 'select' ? (
            <Select
              {...fields}
              label={label}
              autoFocus={!startInEdit || restore.current}
              value={draft}
              options={options}
              onValueChange={edit}
            />
          ) : (
            <input
              className="neu-inline-editor__control"
              type={type === 'textarea' ? 'text' : type}
              {...fields}
              autoFocus={!startInEdit || restore.current}
              aria-label={label}
              value={draft}
              onChange={(e) => edit(e.target.value)}
            />
          )}
          <div className="neu-inline-editor__actions">
            <button
              type="submit"
              disabled={blocked}
              aria-label={save}
              className={
                'neu-button neu-button--icon-only neu-button--brand neu-button--solid neu-button--' +
                size
              }
            >
              <Icon
                name="confirm"
                size={size === 'sm' ? 14 : size === 'lg' ? 18 : 16}
              />
            </button>
            <button
              type="button"
              aria-label={cancel}
              className={
                'neu-button neu-button--icon-only neu-button--neutral neu-button--ghost neu-button--' +
                size
              }
              onClick={() => {
                restore.current = true;
                edit(null);
              }}
            >
              <Icon
                name="close"
                size={size === 'sm' ? 14 : size === 'lg' ? 18 : 16}
              />
            </button>
          </div>
        </form>
      )}
    </div>
  );
}
