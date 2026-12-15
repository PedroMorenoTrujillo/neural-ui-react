'use client';
import { useState, useRef } from 'react';
import { Textarea } from './textarea.js';
import { Button } from './button.js';
import { useValue } from './use-value.js';
import type { State } from './shared.js';
export type JsonEditorProps = State<string> & {
  label: string;
  rows?: number;
  readOnly?: boolean;
  error?: string;
  formatLabel?: string;
  applyLabel?: string;
  cancelLabel?: string;
  documentLabel?: string;
  upLabel?: string;
  validate?: (document: unknown) => string | null;
  onCommit?: (document: unknown) => void;
};
function child(node: unknown, key: string): unknown {
  if (!node || typeof node !== 'object' || !Object.hasOwn(node, key))
    throw new Error('Invalid path');
  return (node as Record<string, unknown>)[key];
}
function parse(text: string, path: string[]) {
  const doc: unknown = JSON.parse(text);
  const node = path.reduce<unknown>(child, doc);
  return { doc, node };
}
export function JsonEditor({
  label,
  rows = 9,
  readOnly,
  error = 'Invalid JSON',
  formatLabel = 'Format',
  applyLabel = 'Apply changes',
  cancelLabel = 'Cancel',
  documentLabel = 'Document',
  upLabel = 'Up one level',
  validate,
  onCommit,
  ...state
}: JsonEditorProps) {
  const [value, setValue] = useValue(state, '{}');
  const [view, setView] = useState<{
    value: string;
    path: string[];
    draft?: string;
  }>({ value, path: [] });
  const field = useRef<HTMLTextAreaElement>(null);
  const path = view.value === value ? view.path : [];
  let original = value,
    keys: string[] = [];
  try {
    const { node } = parse(value, path);
    original = JSON.stringify(node, null, 2);
    if (node && typeof node === 'object') keys = Object.keys(node);
  } catch {}
  const draft = view.value === value ? (view.draft ?? original) : original;
  const dirty = draft !== original;
  let formatted: string | undefined,
    problem: string | null = null,
    doc: unknown;
  try {
    const next: unknown = JSON.parse(draft);
    formatted = JSON.stringify(next, null, 2);
    if (path.length) {
      const root: unknown = JSON.parse(value);
      const parent = path.slice(0, -1).reduce<unknown>(child, root) as Record<
        string,
        unknown
      >;
      const key = path[path.length - 1]!;
      child(parent, key);
      parent[key] = next;
      doc = root;
    } else doc = next;
  } catch {
    problem = error;
  }
  if (!problem && validate) problem = validate(doc);
  function navigate(path: string[]) {
    setView({ value, path });
    field.current?.focus();
  }
  const pointer = path
    .map((k) => '/' + k.replaceAll('~', '~0').replaceAll('/', '~1'))
    .join('');
  return (
    <div className="neu-json-editor">
      <div className="tree neu-json-editor__tree">
        <div className="path neu-json-editor__path">
          {path.length ? (
            <>
              <Button
                size="sm"
                tone="neutral"
                variant="ghost"
                aria-label={upLabel}
                disabled={dirty}
                onClick={() => navigate(path.slice(0, -1))}
              >
                <svg
                  width="18"
                  height="18"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.8"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  aria-hidden="true"
                  focusable="false"
                >
                  <path d="M19 12H5m7-7-7 7 7 7" />
                </svg>
              </Button>
              <code>{pointer}</code>
            </>
          ) : (
            <>
              <svg
                width="18"
                height="18"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.8"
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden="true"
                focusable="false"
              >
                <path d="M9 4H5v6l-2 2 2 2v6h4m6-16h4v6l2 2-2 2v6h-4" />
              </svg>
              <strong>{documentLabel}</strong>
            </>
          )}
        </div>
        {keys.length > 0 && (
          <div className="keys neu-json-editor__keys">
            {keys.map((k) => (
              <Button
                size="sm"
                variant="ghost"
                key={k}
                disabled={dirty}
                onClick={() => navigate([...path, k])}
              >
                {k || '""'}
                <svg
                  width="15"
                  height="15"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.8"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  aria-hidden="true"
                  focusable="false"
                >
                  <path d="m9 6 6 6-6 6" />
                </svg>
              </Button>
            ))}
          </div>
        )}
      </div>
      <Textarea
        label={pointer ? label + ' ' + pointer : label}
        ref={field}
        spellCheck={false}
        rows={rows}
        readOnly={readOnly}
        value={draft}
        onChange={(e) => setView({ value, path, draft: e.target.value })}
        error={problem ?? undefined}
      />
      {!readOnly && (
        <div className="actions neu-json-editor__actions">
          <Button
            size="sm"
            tone="neutral"
            variant="outline"
            disabled={!formatted}
            onClick={() => setView({ value, path, draft: formatted })}
          >
            <svg
              width="16"
              height="16"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.8"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
              focusable="false"
            >
              <path d="M4 5h16M8 10h12M8 15h12M4 20h16" />
            </svg>
            {formatLabel}
          </Button>
          {dirty && (
            <Button
              size="sm"
              variant="ghost"
              tone="neutral"
              onClick={() => navigate(path)}
            >
              {cancelLabel}
            </Button>
          )}
          <Button
            size="sm"
            disabled={!dirty || !!problem}
            onClick={() => {
              if (!dirty || problem) return;
              const next = JSON.stringify(doc, null, 2);
              setValue(next);
              setView({ value: next, path });
              field.current?.focus();
              onCommit?.(doc);
            }}
          >
            {applyLabel}
          </Button>
        </div>
      )}
    </div>
  );
}
