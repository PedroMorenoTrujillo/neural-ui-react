'use client';
import { useId, useState, useRef, useEffect } from 'react';
import { useValue } from './use-value.js';
import type { State } from './shared.js';
export type MentionProps = State<string> & {
  label: string;
  names: readonly string[];
  disabled?: boolean;
  readOnly?: boolean;
  required?: boolean;
  invalid?: boolean;
  rows?: number;
  suggestionsLabel?: string;
  onMention?: (name: string) => void;
};
export function Mention({
  label,
  names,
  disabled,
  readOnly,
  required,
  invalid,
  rows = 4,
  suggestionsLabel,
  onMention,
  ...state
}: MentionProps) {
  const [text, set] = useValue(state, ''),
    [caret, select] = useState<number | null>(null),
    [dismiss, hide] = useState(true),
    [active, move] = useState(0),
    id = useId(),
    field = useRef<HTMLTextAreaElement>(null),
    pending = useRef<number | null>(null);
  const end = caret ?? text.length;
  const query = text.slice(0, end).match(/(?:^|\s)@([\p{L}\p{N}_-]*)$/u)?.[1];
  const choices =
    query === undefined || dismiss || readOnly || disabled
      ? []
      : names.filter((n) => n.toLowerCase().startsWith(query.toLowerCase()));
  const index = choices[active] ? active : 0;
  useEffect(() => {
    if (pending.current !== null) {
      const pos = pending.current;
      pending.current = null;
      field.current?.setSelectionRange(pos, pos);
    }
  }, [text]);
  useEffect(() => {
    if (choices.length)
      document
        .getElementById(id + '-' + index)
        ?.scrollIntoView({ block: 'nearest' });
  }, [index, id, choices.length]);
  function insert(name: string) {
    const prefix = text.slice(0, end - (query?.length ?? 0)) + name + ' ';
    pending.current = prefix.length;
    set(prefix + text.slice(end));
    select(prefix.length);
    field.current?.focus();
    hide(true);
    move(0);
    onMention?.(name);
  }
  return (
    <div className="neu-mention">
      <label className="neu-mention__label" htmlFor={id + '-field'}>
        {label}
      </label>
      <textarea
        id={id + '-field'}
        ref={field}
        className="neu-mention__field"
        value={text}
        rows={rows}
        required={required}
        disabled={disabled}
        readOnly={readOnly}
        aria-invalid={invalid}
        aria-autocomplete="list"
        aria-controls={choices.length ? id : undefined}
        aria-activedescendant={choices.length ? id + '-' + index : undefined}
        onBlur={() => hide(true)}
        onSelect={(e) => select(e.currentTarget.selectionStart)}
        onChange={(e) => {
          select(e.target.selectionStart);
          set(e.target.value);
          hide(false);
          move(0);
        }}
        onKeyDown={(e) => {
          if (
            !choices.length ||
            e.nativeEvent.isComposing ||
            !['Enter', 'Escape', 'ArrowUp', 'ArrowDown'].includes(e.key)
          )
            return;
          e.preventDefault();
          e.stopPropagation();
          if (e.key === 'Escape') hide(true);
          else if (e.key === 'Enter') insert(choices[index]!);
          else
            move(
              (index + choices.length + (e.key === 'ArrowDown' ? 1 : -1)) %
                choices.length,
            );
        }}
      />
      {choices.length > 0 && (
        <ul
          className="neu-mention__suggestions"
          id={id}
          role="listbox"
          aria-label={suggestionsLabel ?? label}
        >
          {choices.map((n, i) => (
            <li
              className="neu-mention__option"
              role="option"
              aria-selected={i === index}
              key={n}
              id={id + '-' + i}
              onMouseDown={(e) => e.preventDefault()}
              onClick={() => insert(n)}
            >
              @{n}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
