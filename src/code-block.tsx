'use client';
import { useState, useEffect } from 'react';
import { Icon } from './icons.js';
export type CodeBlockProps = {
  code: string;
  language: string;
  copyLabel?: string;
  lang?: string;
  copyAriaLabel?: string;
  copiedAriaLabel?: string;
  copiedLabel?: string;
  errorLabel?: string;
  wrap?: boolean;
  density?: 'compact' | 'normal' | 'relaxed' | 'comfortable';
  copyable?: boolean;
};
export function CodeBlock({
  code,
  language,
  lang,
  copyAriaLabel,
  copiedAriaLabel,
  copyLabel = 'Copy code',
  copiedLabel = 'Copied',
  errorLabel = 'Unable to copy',
  wrap = true,
  density,
  copyable = true,
}: CodeBlockProps) {
  const [result, set] = useState<{ code: string; ok: boolean } | null>(null);
  useEffect(() => {
    if (!result) return;
    const timer = setTimeout(() => set(null), 2500);
    return () => clearTimeout(timer);
  }, [result]);
  const message =
    result?.code === code ? (result.ok ? copiedLabel : errorLabel) : '';
  const visible = message || copyLabel;
  const name = message
    ? result?.ok
      ? copiedAriaLabel
      : undefined
    : copyAriaLabel;
  return (
    <div
      lang={lang}
      className={[
        'neu-code-block',
        wrap && 'neu-code-block--wrap',
        density &&
          'neu-code-block--density-' +
            (density === 'comfortable' ? 'relaxed' : density),
      ]
        .filter(Boolean)
        .join(' ')}
    >
      <div className="neu-code-block__header">
        <span aria-hidden="true" className="neu-code-block__dots">
          <span />
          <span />
          <span />
        </span>
        <span className="neu-code-block__lang">{language}</span>
        {copyable && (
          <button
            type="button"
            className="neu-code-block__copy"
            aria-label={
              name && !name.toLowerCase().includes(visible.toLowerCase())
                ? visible + ' · ' + name
                : name || undefined
            }
            onClick={async () => {
              try {
                await navigator.clipboard.writeText(code);
                set({ code, ok: true });
              } catch {
                set({ code, ok: false });
              }
            }}
          >
            <Icon name={message && result?.ok ? 'check' : 'copy'} size={12} />
            {visible}
          </button>
        )}
      </div>
      <span role="status" className="neu-code-block__status">
        {message}
      </span>
      <pre
        className="neu-code-block__pre"
        dir="ltr"
        tabIndex={wrap ? undefined : 0}
      >
        <code
          className="neu-code-block__code"
          style={{
            color: 'var(--neu-code-block-text,#d9e2ff)',
            background: 'transparent',
          }}
        >
          {code}
        </code>
      </pre>
    </div>
  );
}
