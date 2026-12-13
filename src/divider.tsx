export function Divider({
  vertical = false,
  label,
}: {
  vertical?: boolean;
  label?: string;
}) {
  return (
    <div
      role="separator"
      aria-label={label}
      aria-orientation={vertical ? 'vertical' : 'horizontal'}
      className={[
        'neu-divider',
        vertical && 'neu-divider--vertical',
        label && 'neu-divider--has-label',
      ]
        .filter(Boolean)
        .join(' ')}
    >
      {label && <span className="neu-divider__label">{label}</span>}
    </div>
  );
}
