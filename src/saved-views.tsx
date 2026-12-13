'use client';
import { useState, useRef } from 'react';
import { useValue } from './use-value.js';
import { Button } from './button.js';
import { Input } from './input.js';
import { Icon } from './icons.js';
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
            size="sm"
            icon="bookmark"
            onClick={() => onApply(view.value)}
          >
            {view.name}
          </Button>
          {onShare && (
            <Button
              variant="ghost"
              disabled={disabled}
              aria-label={shareLabel + ' ' + view.name}
              onClick={() => onShare(view)}
            >
              <Icon name="share" size={18} />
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
            <Icon name="trash" size={18} />
          </Button>
        </div>
      ))}
    </div>
  );
}
