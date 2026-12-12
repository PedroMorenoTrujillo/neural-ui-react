'use client';
export function ScrollTop({
  label,
  target,
}: {
  label: string;
  target?: string;
}) {
  return (
    <button
      type="button"
      className="neu-action"
      onClick={() => {
        const el = target ? document.getElementById(target) : null;
        if (el) {
          el.scrollIntoView();
          el.focus({ preventScroll: true });
        } else
          window.scrollTo({
            top: 0,
            behavior: matchMedia('(prefers-reduced-motion: reduce)').matches
              ? 'instant'
              : 'smooth',
          });
      }}
    >
      ↑ {label}
    </button>
  );
}
