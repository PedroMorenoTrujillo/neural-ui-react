import { ImageViewer } from './image-viewer.js';
export function Gallery({
  images,
  closeLabel,
}: {
  images: readonly { src: string; alt: string }[];
  closeLabel?: string;
}) {
  return (
    <div className="neu-gallery__surface neu-row">
      {images.map((img) => (
        <ImageViewer key={img.src} {...img} closeLabel={closeLabel} />
      ))}
    </div>
  );
}
