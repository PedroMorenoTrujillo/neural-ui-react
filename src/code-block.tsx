'use client';
import { useState } from 'react';
export function CodeBlock({
  code,
  language,
  copyLabel = 'Copy',
  copiedLabel = 'Copied',
}: {
  code: string;
  language: string;
  copyLabel?: string;
  copiedLabel?: string;
}) {
  const [copied, set] = useState('');
  return (
    <div className="neu-code-block">
      <div
        className="neu-code-block__header"
        style={{ color: 'var(--neu-code-block-text,#d9e2ff)' }}
      >
        {language}
        <button
          type="button"
          className="neu-code-block__copy"
          onClick={() =>
            navigator.clipboard.writeText(code).then(
              () => set(code),
              () => set(''),
            )
          }
        >
          {copied === code ? copiedLabel : copyLabel}
        </button>
      </div>
      <pre className="neu-code-block__pre" dir="ltr">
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
