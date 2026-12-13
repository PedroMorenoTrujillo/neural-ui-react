'use client';
import { useState, useRef } from 'react';
import { useValue } from './use-value.js';
import { type State } from './shared.js';
export function InlineEditor({
  label,
  save = 'Save',
  cancel = 'Cancel',
  multiline = false,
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
          <span aria-hidden="true">✎</span>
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
            if (e.nativeEvent.isComposing) return;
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
          ) : (
            <input
              className="neu-inline-editor__control"
              type="text"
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
              className="neu-button neu-button--sm neu-button--brand neu-button--solid"
            >
              {save}
            </button>
            <button
              type="button"
              className="neu-button neu-button--sm neu-button--neutral neu-button--ghost"
              onClick={() => {
                restore.current = true;
                edit(null);
              }}
            >
              {cancel}
            </button>
          </div>
        </form>
      )}
    </div>
  );
}
