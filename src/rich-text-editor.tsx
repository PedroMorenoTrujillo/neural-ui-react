'use client';
import { Icon } from './icons.js';
import { useId, useLayoutEffect, useRef, useState } from 'react';
import { Dialog } from './dialog.js';
import { Input } from './input.js';
import { Button } from './button.js';
const groups = [
  ['strong', 'em', 'u'],
  ['ul', 'ol'],
  ['link', 'image', 'table'],
  ['clear'],
] as const;
type Action = (typeof groups)[number][number];
const labels = {
  strong: 'Bold',
  em: 'Italic',
  u: 'Underline',
  ul: 'Bulleted list',
  ol: 'Numbered list',
  link: 'Insert link',
  image: 'Add image by URL',
  imageUrl: 'Image URL',
  table: 'Insert table',
  clear: 'Clear formatting',
  variables: 'Variables',
  cancel: 'Cancel',
  url: 'Link URL',
};
const glyph = {
  strong: 'format-bold',
  em: 'format-italic',
  u: 'format-underline',
  ul: 'list-unordered',
  ol: 'list-ordered',
  link: 'insert-link',
  image: 'insert-image',
  table: 'table',
  clear: 'clear-format',
};
export type RichTextEditorProps = {
  label: string;
  initialText?: string;
  required?: boolean;
  invalid?: boolean;
  variablesLabel?: string;
  variablesAriaLabel?: string;
  maxPastedImageBytes?: number;
  onImageRejected?: (file: File) => void;
  minHeight?: React.CSSProperties['minHeight'];
  hint?: string;
  error?: string;
  preview?: React.ReactNode;
  previewLabel?: string;
  boldLabel?: string;
  italicLabel?: string;
  labels?: Partial<typeof labels>;
  variables?: readonly string[];
  size?: 'sm' | 'md' | 'lg';
  readOnly?: boolean;
  disabled?: boolean;
  placeholder?: string;
  onTextChange?: (text: string) => void;
  onHtmlChange?: (html: string) => void;
};
export function RichTextEditor({
  required,
  invalid,
  variablesLabel,
  variablesAriaLabel,
  maxPastedImageBytes = 0,
  onImageRejected,
  label,
  initialText,
  minHeight,
  hint,
  error,
  preview,
  previewLabel = 'Preview',
  boldLabel,
  italicLabel,
  labels: custom,
  variables = [],
  readOnly,
  disabled,
  size = 'md',
  placeholder,
  onTextChange,
  onHtmlChange,
}: RichTextEditorProps) {
  const text = { ...labels, ...custom };
  if (boldLabel) text.strong = boldLabel;
  if (italicLabel) text.em = italicLabel;
  const id = useId(),
    ref = useRef<HTMLDivElement>(null),
    last = useRef<Range | null>(null),
    pendingInsert = useRef<{ kind: 'link' | 'image'; value: string } | null>(
      null,
    ),
    url = useRef<HTMLInputElement>(null);
  const [prompt, setPrompt] = useState<'link' | 'image' | null>(null);
  const [focused, setFocused] = useState(false),
    [active, setActive] = useState<Action>('strong');
  const editable = !readOnly && !disabled;
  function remember() {
    const s = window.getSelection();
    if (
      s?.rangeCount &&
      ref.current?.contains(s.getRangeAt(0).commonAncestorContainer)
    )
      last.current = s.getRangeAt(0).cloneRange();
  }
  function emit() {
    const el = ref.current;
    if (!el) return;
    onTextChange?.(el.innerText);
    onHtmlChange?.(el.innerHTML);
  }
  function perform(action: Action | 'insert', value = '') {
    const el = ref.current,
      sel = window.getSelection();
    if (!el || !sel || !editable) return;
    if ((action === 'link' || action === 'image') && !value) {
      setPrompt(action);
      return;
    }
    let r = last.current;
    if (!r || !el.contains(r.commonAncestorContainer)) {
      r = document.createRange();
      r.selectNodeContents(el);
      r.collapse(false);
    }
    const valueText = r.toString();
    const content = document.createDocumentFragment();
    if (action === 'image') {
      const img = document.createElement('img');
      img.src = value;
      img.alt = '';
      img.style.maxWidth = '100%';
      content.append(img);
    } else if (action === 'insert' || action === 'clear') {
      if (action === 'clear' && r.collapsed) r.selectNodeContents(el);
      content.append(
        document.createTextNode(action === 'insert' ? value : r.toString()),
      );
    } else if (action === 'table') {
      const table = document.createElement('table');
      for (let i = 0; i < 2; i++) {
        const row = table.insertRow();
        for (let j = 0; j < 2; j++) {
          const cell = document.createElement(i ? 'td' : 'th');
          if (!i) cell.setAttribute('scope', 'col');
          if (!i && !j && valueText) cell.textContent = valueText;
          else cell.append(document.createElement('br'));
          row.append(cell);
        }
      }
      content.append(table);
    } else if (action === 'ol' || action === 'ul') {
      const list = document.createElement(action);
      for (const line of valueText.split(/\r?\n/)) {
        const li = document.createElement('li');
        if (line) li.textContent = line;
        else li.append(document.createElement('br'));
        list.append(li);
      }
      content.append(list);
    } else {
      const node = document.createElement(action === 'link' ? 'a' : action);
      if (action === 'link') {
        node.setAttribute('href', value);
        node.textContent = valueText || value;
      } else if (r.collapsed) {
        node.append(document.createTextNode('\u200b'));
      } else {
        const fragment = r.extractContents();
        for (const block of fragment.querySelectorAll('p,div'))
          block.replaceWith(...block.childNodes);
        node.append(fragment);
      }
      content.append(node);
    }
    const target = content.firstChild!;
    r.deleteContents();
    r.insertNode(content);
    el.focus();
    const next = document.createRange();
    if (action === 'insert' || action === 'image') {
      next.setStartAfter(target);
      next.collapse(true);
    } else {
      const inner =
        target instanceof Element
          ? (target.querySelector('li,th') ?? target)
          : target;
      next.selectNodeContents(inner);
      if (!valueText) next.collapse(false);
    }
    sel.removeAllRanges();
    sel.addRange(next);
    remember();
    emit();
  }
  function insertUrl() {
    const field = url.current;
    if (!field?.reportValidity() || !/^https?:\/\//i.test(field.value)) return;
    if (!prompt) return;
    pendingInsert.current = { kind: prompt, value: field.value };
    setPrompt(null);
  }

  // Restore the selection after Dialog releases the inert editor.
  useLayoutEffect(() => {
    if (!editable && prompt) setPrompt(null);
    if (prompt || pendingInsert.current === null) return;
    const { kind, value } = pendingInsert.current;
    pendingInsert.current = null;
    perform(kind, value);
  }, [prompt, editable]);

  return (
    <div
      className={'neu-rich-text-editor-host neu-rich-text-editor-host--' + size}
    >
      <div
        className={
          'neu-rich-text-editor' +
          (disabled ? ' neu-rich-text-editor--disabled' : '')
        }
      >
        <span id={id} className="neu-rich-text-editor__label">
          {label}
        </span>
        <div
          className={
            'neu-rich-text-editor__frame' +
            (focused ? ' neu-rich-text-editor__frame--focused' : '')
          }
        >
          <div
            className="neu-rich-text-editor__toolbar"
            role="toolbar"
            aria-labelledby={id}
            onKeyDown={(e) => {
              if (!['ArrowLeft', 'ArrowRight', 'Home', 'End'].includes(e.key))
                return;
              e.preventDefault();
              const b = Array.from(e.currentTarget.querySelectorAll('button')),
                i = b.indexOf(e.target as HTMLButtonElement),
                step =
                  e.key ===
                  (getComputedStyle(e.currentTarget).direction === 'rtl'
                    ? 'ArrowLeft'
                    : 'ArrowRight')
                    ? 1
                    : -1;
              b[
                e.key === 'Home'
                  ? 0
                  : e.key === 'End'
                    ? b.length - 1
                    : (i + b.length + step) % b.length
              ]?.focus();
            }}
          >
            {groups.map((group) => (
              <div
                key={group[0]}
                className="neu-rich-text-editor__toolbar-group"
              >
                {group.map((action) => (
                  <Button
                    key={action}
                    disabled={!editable}
                    className="neu-button--icon-only"
                    aria-label={text[action]}
                    title={text[action]}
                    size="sm"
                    tone="neutral"
                    variant="ghost"
                    tabIndex={active === action ? 0 : -1}
                    onFocus={() => setActive(action)}
                    onMouseDown={(e) => e.preventDefault()}
                    onClick={() => perform(action)}
                  >
                    <Icon name={glyph[action]} />
                  </Button>
                ))}
              </div>
            ))}
          </div>
          {variables.length > 0 && (
            <div
              className="neu-rich-text-editor__variables"
              role="group"
              aria-label={
                variablesAriaLabel || variablesLabel || text.variables
              }
            >
              <span className="neu-rich-text-editor__variables-label">
                {variablesLabel || text.variables}
              </span>
              {variables.map((name) => (
                <button
                  type="button"
                  className="neu-rich-text-editor__variable"
                  key={name}
                  disabled={!editable}
                  onMouseDown={(e) => e.preventDefault()}
                  onClick={() => perform('insert', '{{' + name + '}}')}
                >
                  {name}
                </button>
              ))}
            </div>
          )}
          {editable && prompt && (
            <Dialog
              className="neu-rich-text-editor__link-dialog"
              size="sm"
              title={text[prompt]}
              open
              onOpenChange={(open) => {
                if (!open) setPrompt(null);
              }}
              initialFocus={url}
              showCloseButton={false}
              footer={
                <>
                  <Button
                    variant="outline"
                    tone="neutral"
                    onClick={() => setPrompt(null)}
                  >
                    {text.cancel}
                  </Button>
                  <Button onClick={insertUrl}>{text[prompt]}</Button>
                </>
              }
            >
              <Input
                label={prompt === 'image' ? text.imageUrl : text.url}
                staticLabel
                ref={url}
                type="url"
                required
                pattern="https?://.+"
                placeholder="https://"
                onKeyDown={(event) => {
                  if (event.key === 'Enter' && !event.nativeEvent.isComposing) {
                    event.preventDefault();
                    insertUrl();
                  }
                }}
              />
            </Dialog>
          )}
          <div
            className="neu-rich-text-editor__surface"
            style={minHeight == null ? undefined : { minHeight }}
            ref={ref}
            data-placeholder={placeholder}
            onFocus={() => setFocused(true)}
            onSelect={remember}
            onBlur={() => {
              remember();
              setFocused(false);
            }}
            contentEditable={editable}
            tabIndex={disabled ? -1 : 0}
            suppressContentEditableWarning
            role="textbox"
            aria-multiline="true"
            aria-invalid={error ? true : invalid}
            aria-required={required}
            aria-describedby={error || hint ? id + '-help' : undefined}
            aria-labelledby={id}
            aria-readonly={readOnly}
            aria-disabled={disabled}
            onPaste={(e) => {
              e.preventDefault();
              remember();
              const file = e.clipboardData.files[0];
              if (file && file.type.startsWith('image/')) {
                if (
                  !editable ||
                  !(file.size <= maxPastedImageBytes) ||
                  !/^image\/(jpeg|png|gif|webp)$/.test(file.type)
                ) {
                  onImageRejected?.(file);
                  return;
                }
                const reader = new FileReader();
                const target = ref.current,
                  range = last.current?.cloneRange();
                reader.onload = () => {
                  if (
                    target?.isContentEditable &&
                    target === ref.current &&
                    typeof reader.result === 'string' &&
                    document.activeElement === target
                  ) {
                    if (range) last.current = range;
                    perform('image', reader.result);
                  }
                };
                reader.onerror = () => onImageRejected?.(file);
                reader.readAsDataURL(file);
                return;
              }
              perform('insert', e.clipboardData.getData('text/plain'));
            }}
            onDrop={(e) => e.preventDefault()}
            onInput={() => {
              remember();
              emit();
            }}
          >
            {initialText && <p>{initialText}</p>}
          </div>
        </div>
      </div>
      {(error || hint) && (
        <p
          id={id + '-help'}
          className={
            error ? 'neu-rich-text-editor__error' : 'neu-rich-text-editor__hint'
          }
          role={error ? 'alert' : undefined}
        >
          {error || hint}
        </p>
      )}
      {preview != null && (
        <details className="neu-rich-text-editor__preview">
          <summary>{previewLabel}</summary>
          <div className="neu-rich-text-editor__preview-content">{preview}</div>
        </details>
      )}
    </div>
  );
}
