'use client';
import { useState, useRef } from 'react';
import { useValue } from './use-value.js';
import { Button } from './button.js';
import { Input } from './input.js';
export type SavedView<T> = { name: string; value: T };
export type SavedViewsProps<T> = {
  value: T;
  label: string;
  save?: string;
  onApply: (v: T) => void;
  views?: readonly SavedView<T>[];
  defaultViews?: readonly SavedView<T>[];
  onViewsChange?: (views: readonly SavedView<T>[]) => void;
  onShare?: (view: SavedView<T>) => void;
  removeLabel?: string;
  shareLabel?: string;
  duplicateLabel?: string;
  disabled?: boolean;
};
export function SavedViews<T>({
  value,
  label,
  save = 'Save view',
  onApply,
  views: controlled,
  defaultViews,
  onViewsChange,
  onShare,
  removeLabel = 'Remove',
  shareLabel = 'Share',
  duplicateLabel = 'This name is in use.',
  disabled = false,
}: SavedViewsProps<T>) {
  const [views, set] = useValue<readonly SavedView<T>[]>(
    {
      value: controlled,
      defaultValue: defaultViews,
      onValueChange: onViewsChange,
    },
    [],
  );
  const [name, edit] = useState('');
  const input = useRef<HTMLInputElement>(null);
  const clean = name.trim(),
    duplicate =
      !!clean &&
      views.some((v) => v.name.trim().toLowerCase() === clean.toLowerCase());
  function store() {
    if (!clean || disabled || duplicate) return;
    set([...views, { name: clean, value }]);
    edit('');
    input.current?.focus();
  }
  return (
    <div className="neu-saved-views">
      <div className="row neu-saved-views__row">
        <Input
          ref={input}
          staticLabel
          label={label}
          disabled={disabled}
          value={name}
          onChange={(e) => edit(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === 'Enter' && !e.nativeEvent.isComposing) {
              e.preventDefault();
              store();
            }
          }}
        />
        <Button disabled={disabled || !clean || duplicate} onClick={store}>
          {save}
        </Button>
      </div>
      {duplicate && <span role="status">{duplicateLabel}</span>}
      {views.map((view, i) => (
        <div className="view neu-saved-views__view" key={view.name}>
          <Button
            variant="ghost"
            disabled={disabled}

            onClick={() => onApply(view.value)}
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
              <path d="M6 4h12v17l-6-4-6 4z" />
            </svg>
            {view.name}
          </Button>
          {onShare && (
            <Button
              variant="ghost"
              disabled={disabled}
              aria-label={shareLabel + ' ' + view.name}
              onClick={() => onShare(view)}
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
                <path d="M12 15V3m-5 5 5-5 5 5M5 11H3v10h18V11h-2" />
              </svg>
            </Button>
          )}
          <Button
            variant="ghost"
            disabled={disabled}
            aria-label={removeLabel + ' ' + view.name}
            onClick={() => {
              set(views.filter((_, index) => index !== i));
              input.current?.focus();
            }}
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
              <path d="M4 6h16M6 6l1 15h10l1-15M9 6V3h6v3m-5 4v7m4-7v7" />
            </svg>
          </Button>
        </div>
      ))}
    </div>
  );
}
