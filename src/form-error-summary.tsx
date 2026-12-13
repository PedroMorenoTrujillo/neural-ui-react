'use client';
export function FormErrorSummary({
  title,
  errors,
  onNavigate,
}: {
  title: string;
  /** Reveal collapsed fields before focus moves to the invalid control. */
  onNavigate?: (id: string) => void;
  errors: readonly { id: string; message: string }[];
}) {
  return errors.length ? (
    <div className="neu-surface" role="alert" tabIndex={-1}>
      <strong>{title}</strong>
      <ul>
        {errors.map(({ id, message }) => (
          <li key={id}>
            <a
              href={'#' + encodeURIComponent(id)}
              onClick={(e) => {
                const doc = e.currentTarget.ownerDocument;
                onNavigate?.(id);
                const el = doc.getElementById(id);
                if (onNavigate && (!el || el.closest('[hidden]'))) {
                  e.preventDefault();
                  doc.defaultView?.requestAnimationFrame(() =>
                    doc.getElementById(id)?.focus(),
                  );
                  return;
                }
                if (el) {
                  e.preventDefault();
                  el.focus();
                }
              }}
            >
              {message}
            </a>
          </li>
        ))}
      </ul>
    </div>
  ) : null;
}
