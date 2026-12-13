import qr from 'qrcode-generator';
export function QrCode({
  value,
  label,
  size = 180,
  errorLabel = 'Unable to generate QR code',
  level = 'M',
}: {
  value: string;
  label: string;
  size?: number;
  errorLabel?: string;
  level?: 'L' | 'M' | 'Q' | 'H';
}) {
  if (!value) return <div className="neu-qr-code" />;
  try {
    const code = qr(0, level);
    code.addData(
      Array.from(new TextEncoder().encode(value), (byte) =>
        String.fromCharCode(byte),
      ).join(''),
      'Byte',
    );
    code.make();
    const count = code.getModuleCount();
    let path = '';
    for (let y = 0; y < count; y++)
      for (let x = 0; x < count; x++)
        if (code.isDark(y, x))
          path += 'M' + (x + 4) + ' ' + (y + 4) + 'h1v1h-1z';
    return (
      <div className="neu-qr-code">
        <svg
          role="img"
          aria-label={label}
          viewBox={'0 0 ' + (count + 8) + ' ' + (count + 8)}
          width={size}
          height={size}
          shapeRendering="crispEdges"
        >
          <rect width="100%" height="100%" fill="white" />
          <path d={path} fill="black" />
        </svg>
      </div>
    );
  } catch {
    return (
      <div className="neu-qr-code">
        <span role="alert">{errorLabel}</span>
      </div>
    );
  }
}
