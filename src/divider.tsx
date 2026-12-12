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
      style={
        vertical
          ? {
              borderInlineStart: '1px solid var(--neu-border)',
              alignSelf: 'stretch',
            }
          : { borderBlockStart: '1px solid var(--neu-border)', width: '100%' }
      }
    />
  );
}
