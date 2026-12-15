'use client';
import { useNeuralConfig } from './config.js';

import { useState, useRef, useEffect, useId } from 'react';
import { ModalFrame } from './modal-frame.js';
import { Icon } from './icons.js';
import type { MenuItem } from './menu.js';
export function CommandPalette({
  label,
  items,
  shortcut = false,
  closeLabel,
  locale: localeProp,
}: {
  label: string;
  shortcut?: boolean;
  items: readonly (MenuItem & { group?: string; description?: string })[];
  locale?: 'es' | 'en';
  closeLabel?: string;
}) {
  const config = useNeuralConfig();
  const locale =
    localeProp ?? (config.locale?.toLowerCase().startsWith('es') ? 'es' : 'en');

  const [open, set] = useState(false),
    [query, edit] = useState('');
  const search = useRef<HTMLInputElement>(null),
    id = useId(),
    [active, move] = useState(0);
  useEffect(() => {
    if (!shortcut) return;
    function handler(e: KeyboardEvent) {
      if (
        !e.defaultPrevented &&
        !e.isComposing &&
        (e.ctrlKey || e.metaKey) &&
        e.key.toLowerCase() === 'k'
      ) {
        e.preventDefault();
        edit('');
        move(0);
        set(true);
      }
    }
    document.addEventListener('keydown', handler);
    return () => document.removeEventListener('keydown', handler);
  }, [shortcut]);
  const es = locale === 'es';
  const grouped = new Map<string, (typeof items)[number][]>();
  for (const item of items) {
    if (
      ![item.label, item.description, item.group].some((v) =>
        v?.toLocaleLowerCase(locale).includes(query.toLocaleLowerCase(locale)),
      )
    )
      continue;
    const name = item.group ?? '';
    if (!grouped.has(name)) grouped.set(name, []);
    grouped.get(name)!.push(item);
  }
  const matches = Array.from(grouped.values()).flat();
  const enabled = matches.filter((x) => !x.disabled),
    current = enabled[active] ?? enabled[0];
  function select(i?: MenuItem) {
    if (i && !i.disabled) {
      i.onSelect();
      set(false);
    }
  }
  return (
    <>
      <button
        type="button"
        className="neu-button neu-button--brand neu-button--md neu-button--solid"
        onClick={() => {
          edit('');
          move(0);
          set(true);
        }}
      >
        {label}
      </button>
      <ModalFrame
        className="neu-cmd"
        label={label}
        initialFocus={search}
        open={open}
        onOpenChange={set}
      >
        <div className="neu-cmd__search-wrap">
          <span className="neu-cmd__search-icon" aria-hidden="true">
            <Icon name="search" />
          </span>
          <label className="neu-cmd__sr-only" htmlFor={id + '-query'}>
            {label}
          </label>
          <input
            id={id + '-query'}
            className="neu-cmd__input"
            placeholder={es ? 'Buscar comando' : 'Find command'}
            ref={search}
            role="combobox"
            aria-expanded="true"
            aria-autocomplete="list"
            aria-controls={id}
            aria-activedescendant={
              current ? id + '-' + matches.indexOf(current) : undefined
            }
            aria-label={label}
            value={query}
            onChange={(e) => {
              edit(e.target.value);
              move(0);
            }}
            onKeyDown={(e) => {
              if (e.nativeEvent.isComposing) return;
              if (e.key === 'Enter') {
                e.preventDefault();
                select(current);
                return;
              }
              if (
                !enabled.length ||
                !['ArrowDown', 'ArrowUp', 'Home', 'End'].includes(e.key)
              )
                return;
              e.preventDefault();
              const n = enabled.length;
              const next =
                e.key === 'Home'
                  ? 0
                  : e.key === 'End'
                    ? n - 1
                    : (active + (e.key === 'ArrowDown' ? 1 : -1) + n) % n;
              move(next);
              document
                .getElementById(id + '-' + matches.indexOf(enabled[next]!))
                ?.scrollIntoView({ block: 'nearest' });
            }}
          />
          <button
            aria-keyshortcuts="Escape"
            type="button"
            className="neu-cmd__esc-hint"
            onClick={() => set(false)}
          >
            <kbd>Esc</kbd>{' '}
            <span className="neu-cmd__sr-only">{closeLabel ?? 'Close'}</span>
          </button>
        </div>
        {!matches.length && (
          <p className="neu-cmd__empty" role="status">
            {es ? 'Sin resultados para' : 'No results for'} “{query}”
          </p>
        )}
        <div
          className="neu-cmd__results"
          id={id}
          role="listbox"
          aria-label={label}
        >
          {Array.from(grouped, ([name, entries], g) => (
            <section
              className="neu-cmd__group"
              key={name}
              role={name ? 'group' : 'presentation'}
              aria-labelledby={name ? id + '-group-' + g : undefined}
            >
              {name && (
                <h3 className="neu-cmd__group-label" id={id + '-group-' + g}>
                  {name}
                </h3>
              )}
              <ul className="neu-cmd__list" role="presentation">
                {entries.map((i) => (
                  <li key={i.id} role="presentation" className="neu-cmd__item">
                    <button
                      type="button"
                      role="option"
                      aria-selected={current === i}
                      id={id + '-' + matches.indexOf(i)}
                      onMouseEnter={() => {
                        if (!i.disabled) move(enabled.indexOf(i));
                      }}
                      tabIndex={-1}
                      className={[
                        'neu-cmd__action',
                        current === i && 'neu-cmd__action--active',
                        i.disabled && 'neu-cmd__action--disabled',
                      ]
                        .filter(Boolean)
                        .join(' ')}
                      disabled={i.disabled}
                      onClick={() => select(i)}
                    >
                      {i.icon && (
                        <span className="neu-cmd__item-icon" aria-hidden="true">
                          {i.icon}
                        </span>
                      )}
                      <span className="neu-cmd__item-text">
                        <span className="neu-cmd__item-label">
                          {i.content ?? i.label}
                        </span>
                        {i.description && (
                          <span className="neu-cmd__item-description">
                            {i.description}
                          </span>
                        )}
                      </span>
                      {i.shortcut && (
                        <kbd className="neu-cmd__item-shortcut">
                          {i.shortcut}
                        </kbd>
                      )}
                    </button>
                  </li>
                ))}
              </ul>
            </section>
          ))}
        </div>
        <div className="neu-cmd__footer" aria-hidden="true">
          <span>
            <kbd>↑↓</kbd> {es ? 'navegar' : 'navigate'}
          </span>
          <span>
            <kbd>↵</kbd> {es ? 'ejecutar' : 'activate'}
          </span>
          <span>
            <kbd>ESC</kbd> {es ? 'cerrar' : 'close'}
          </span>
        </div>
      </ModalFrame>
    </>
  );
}
