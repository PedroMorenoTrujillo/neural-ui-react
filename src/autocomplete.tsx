'use client';
import { useId, type ComponentProps } from 'react';
import { Input } from './input.js';
export function Autocomplete({
  suggestions,
  ...props
}: ComponentProps<typeof Input> & { suggestions: readonly string[] }) {
  const id = useId();
  return (
    <>
      <Input {...props} list={id} />
      <datalist id={id}>
        {suggestions.map((v) => (
          <option key={v} value={v} />
        ))}
      </datalist>
    </>
  );
}
