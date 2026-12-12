'use client';
export function FormErrorSummary({
  title,
  errors,
}: {
  title: string;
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
                const el = document.getElementById(id);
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
