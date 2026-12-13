'use client';
import { useState, useRef } from 'react';
import { Textarea } from './textarea.js';
import { Button } from './button.js';
import { Icon } from './icons.js';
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
                <Icon name="previous" size={18} />
              </Button>
              <code>{pointer}</code>
            </>
          ) : (
            <>
              <Icon name="braces" size={18} />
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
                <Icon name="next" size={15} />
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
            <Icon name="format" />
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
            <Icon name="check" />
            {applyLabel}
          </Button>
        </div>
      )}
    </div>
  );
}
