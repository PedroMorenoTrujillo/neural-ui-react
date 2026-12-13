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
    <div className="neu-form-error-summary">
      <section role="alert" tabIndex={-1}>
        <p>
          <strong>{title}</strong>
        </p>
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
      </section>
    </div>
  ) : null;
}
