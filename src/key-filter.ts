'use client';
import { useState, type ChangeEvent, type CompositionEvent } from 'react';
const patterns = {
  pint: /^\d*$/,
  int: /^-?\d*$/,
  pnum: /^[\d.]*$/,
  num: /^-?[\d.]*$/,
  money: /^[\d.\s,]*$/,
  hex: /^[0-9a-f]*$/i,
  email: /^[a-z0-9_.@-]*$/i,
  alpha: /^[a-z_]*$/i,
  alphanum: /^[a-z0-9_]*$/i,
};
export type KeyFilterPattern = keyof typeof patterns | RegExp;
export function matchesKeyFilter(text: string, pattern: KeyFilterPattern) {
  const re = typeof pattern === 'string' ? patterns[pattern] : pattern;
  return re.global || re.sticky
    ? new RegExp(re.source, re.flags.replace(/[gy]/g, '')).test(text)
    : re.test(text);
}

type Field = HTMLInputElement | HTMLTextAreaElement;
/** Controlled input bindings. Defer validation while an IME owns the text. */
export function useKeyFilter({
  value,
  onValueChange,
  pattern,
  validateOnly = false,
}: {
  value: string;
  onValueChange: (value: string) => void;
  pattern: KeyFilterPattern;
  validateOnly?: boolean;
}) {
  const [draft, setDraft] = useState<string | null>(null);
  function accept(next: string) {
    if ((validateOnly || matchesKeyFilter(next, pattern)) && next !== value)
      onValueChange(next);
  }
  return {
    valid: draft !== null || matchesKeyFilter(value, pattern),
    inputProps: {
      value: draft ?? value,
      onCompositionStart: (e: CompositionEvent<Field>) =>
        setDraft(e.currentTarget.value),
      onCompositionEnd: (e: CompositionEvent<Field>) => {
        setDraft(null);
        accept(e.currentTarget.value);
      },
      onChange: (e: ChangeEvent<Field>) => {
        if (draft !== null || (e.nativeEvent as InputEvent).isComposing)
          setDraft(e.currentTarget.value);
        else accept(e.currentTarget.value);
      },
    },
  };
}
