'use client';
import { useRef } from 'react';
export function RichTextEditor({
  label,
  initialText,
  boldLabel = 'Bold',
  italicLabel = 'Italic',
  onTextChange,
}: {
  label: string;
  initialText?: string;
  boldLabel?: string;
  italicLabel?: string;
  onTextChange?: (text: string) => void;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const last = useRef<Range | null>(null);
  function remember() {
    const s = window.getSelection();
    if (s?.rangeCount && ref.current?.contains(s.anchorNode))
      last.current = s.isCollapsed ? null : s.getRangeAt(0).cloneRange();
  }
  function wrap(tag: 'strong' | 'em') {
    const selection = window.getSelection();
    if (!selection) return;
    const range =
      selection.rangeCount &&
      !selection.isCollapsed &&
      ref.current?.contains(selection.anchorNode)
        ? selection.getRangeAt(0)
        : last.current;
    if (!range || range.collapsed) return;
    if (!ref.current?.contains(range.commonAncestorContainer)) return;
    const el = document.createElement(tag);
    el.append(range.extractContents());
    range.insertNode(el);
    ref.current.focus();
    selection.selectAllChildren(el);
    remember();
    onTextChange?.(ref.current.innerText);
  }
  return (
    <div className="neu-rich-text-editor__frame">
      <div className="neu-rich-text-editor__toolbar">
        {(
          [
            ['strong', boldLabel],
            ['em', italicLabel],
          ] as const
        ).map(([tag, text]) => (
          <button
            key={tag}
            type="button"
            className="neu-button neu-button--neutral neu-button--ghost neu-button--sm"
            onMouseDown={(e) => e.preventDefault()}
            onClick={() => wrap(tag)}
          >
            {text}
          </button>
        ))}
      </div>
      <div
        className="neu-rich-text-editor__surface"
        ref={ref}
        onSelect={remember}
        onBlur={remember}
        contentEditable
        suppressContentEditableWarning
        role="textbox"
        aria-multiline="true"
        aria-label={label}
        onPaste={(e) => {
          e.preventDefault();
          const sel = window.getSelection();
          if (sel?.rangeCount) {
            const r = sel.getRangeAt(0);
            r.deleteContents();
            const node = document.createTextNode(
              e.clipboardData.getData('text/plain'),
            );
            r.insertNode(node);
            sel.collapse(node, node.length);
            onTextChange?.(e.currentTarget.innerText);
          }
        }}
        onInput={(e) => onTextChange?.(e.currentTarget.innerText)}
      >
        {initialText}
      </div>
    </div>
  );
}
