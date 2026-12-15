'use client';
import { useState, useEffect } from 'react';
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
            {message && result?.ok ? (
              <svg
                width="12"
                height="12"
                aria-hidden="true"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2.5"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <polyline points="20 6 9 17 4 12" />
              </svg>
            ) : (
              <svg
                width="12"
                height="12"
                aria-hidden="true"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <rect x="9" y="9" width="13" height="13" rx="2" ry="2" />
                <path d="M5 15H4a2 2 0 01-2-2V4a2 2 0 012-2h9a2 2 0 012 2v1" />
              </svg>
            )}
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
