export function PdfViewer({
  src,
  title,
  height = 400,
}: {
  src: string;
  title: string;
  height?: number;
}) {
  if (!/^(?:https?:\/\/|blob:|\.?\.?\/)/i.test(src))
    throw Error('Use an HTTP, blob or relative PDF URL');
  return (
    <div className="neu-stack" style={{ width: '100%' }}>
      <object
        type="application/pdf"
        aria-label={title}
        data={src}
        width="100%"
        height={height}
      >
        {title}
      </object>
      <a href={src} download>
        {title}
      </a>
    </div>
  );
}
