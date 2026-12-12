'use client';
import { useState } from 'react';
import type { State } from './shared.js';
export function useValue<T>(
  { value, defaultValue, onValueChange }: State<T>,
  fallback: T,
): [T, (v: T) => void] {
  const [local, set] = useState(
    defaultValue === undefined ? fallback : defaultValue,
  );
  return [
    value === undefined ? local : value,
    (next) => {
      if (value === undefined) set(next);
      onValueChange?.(next);
    },
  ];
}
