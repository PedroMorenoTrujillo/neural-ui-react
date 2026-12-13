'use client';
import { useState, useRef } from 'react';
import { useValue } from './use-value.js';
import { type State } from './shared.js';
export function InlineEditor({
  label,
  save = 'Save',
  cancel = 'Cancel',
  multiline = false,
  ...state
}: State<string> & {
  label: string;
  save?: string;
  cancel?: string;
  multiline?: boolean;
}) {
  const restore = useRef(false);
  const [value, set] = useValue(state, ''),
    [draft, edit] = useState<string | null>(null);
  return (
    <div className="neu-inline-editor">
      {draft === null ? (
        <button
          className="neu-inline-editor__display neu-button neu-button--ghost neu-button--md neu-button--neutral"
          type="button"
          ref={(el) => {
            if (el && restore.current) {
              restore.current = false;
              el.focus();
            }
          }}
          onClick={() => {
            restore.current = true;
            edit(value);
          }}
        >
          <span className="neu-inline-editor__value">{value || label}</span>
          <span aria-hidden="true">✎</span>
        </button>
      ) : (
        <form
          className="neu-inline-editor__edit"
          onSubmit={(e) => {
            e.preventDefault();
            set(draft);
            edit(null);
          }}
          onKeyDown={(e) => {
            if (e.nativeEvent.isComposing) return;
            if (e.key === 'Enter' && multiline && (e.ctrlKey || e.metaKey)) {
              e.preventDefault();
              e.currentTarget.requestSubmit();
            }
            if (e.key === 'Escape') edit(null);
          }}
        >
          {multiline ? (
            <textarea
              className="neu-inline-editor__field"
              autoFocus
              aria-label={label}
              value={draft}
              onChange={(e) => edit(e.target.value)}
            />
          ) : (
            <input
              className="neu-inline-editor__control"
              type="text"
              autoFocus
              aria-label={label}
              value={draft}
              onChange={(e) => edit(e.target.value)}
            />
          )}
          <div className="neu-inline-editor__actions">
            <button
              type="submit"
              className="neu-button neu-button--sm neu-button--brand neu-button--solid"
            >
              {save}
            </button>
            <button
              type="button"
              className="neu-button neu-button--sm neu-button--neutral neu-button--ghost"
              onClick={() => edit(null)}
            >
              {cancel}
            </button>
          </div>
        </form>
      )}
    </div>
  );
}
