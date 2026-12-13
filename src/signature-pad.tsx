'use client';
import { Button } from './button.js';
import { useRef, useState } from 'react';
export function SignaturePad({
  label,
  clearLabel = 'Clear',
  undoLabel = 'Undo',
  typeLabel,
  applyLabel = 'Apply',
  onChange,
  downloadLabel,
  showTyping,
  disabled,
}: {
  label: string;
  clearLabel?: string;
  undoLabel?: string;
  typeLabel?: string;
  applyLabel?: string;
  downloadLabel?: string;
  showTyping?: boolean;
  disabled?: boolean;
  onChange?: (png: string | null) => void;
}) {
  const ref = useRef<HTMLCanvasElement>(null),
    pointer = useRef<number | null>(null);
  const history = useRef<ImageData[]>([]),
    [name, edit] = useState(''),
    [count, setCount] = useState(0);
  function save(ctx: CanvasRenderingContext2D) {
    history.current.push(ctx.getImageData(0, 0, 600, 200));
    if (history.current.length > 20) history.current.shift();
    setCount(history.current.length);
  }
  function emit(ctx: CanvasRenderingContext2D) {
    onChange?.(
      ctx.getImageData(0, 0, 600, 200).data.some((x) => x)
        ? ctx.canvas.toDataURL()
        : null,
    );
  }
  function point(e: React.PointerEvent<HTMLCanvasElement>, start = false) {
    const canvas = e.currentTarget,
      ctx = canvas.getContext('2d'),
      rect = canvas.getBoundingClientRect();
    if (!ctx) return;
    const x = ((e.clientX - rect.left) * canvas.width) / rect.width,
      y = ((e.clientY - rect.top) * canvas.height) / rect.height;
    ctx.lineWidth = 3;
    ctx.lineCap = 'round';
    if (start) {
      save(ctx);
      ctx.beginPath();
      ctx.moveTo(x, y);
    }
    ctx.lineTo(x, y);
    ctx.stroke();
  }
  return (
    <div className="neu-signature-pad" role="group" aria-label={label}>
      <strong>{label}</strong>
      <canvas
        ref={ref}
        width={600}
        height={200}
        aria-disabled={disabled}
        aria-label={label}
        onPointerDown={(e) => {
          if (disabled || pointer.current !== null || e.button !== 0) return;
          pointer.current = e.pointerId;
          e.currentTarget.setPointerCapture(e.pointerId);
          point(e, true);
        }}
        onPointerMove={(e) => {
          if (!disabled && pointer.current === e.pointerId) point(e);
        }}
        onLostPointerCapture={(e) => {
          if (pointer.current === e.pointerId) {
            pointer.current = null;
            const ctx = e.currentTarget.getContext('2d');
            if (ctx) emit(ctx);
          }
        }}
      />
      {typeLabel && (
        <form
          className={
            showTyping
              ? 'neu-signature-pad__type'
              : 'neu-signature-pad__type neu-signature-pad__type--keyboard'
          }
          onSubmit={(e) => {
            e.preventDefault();
            const ctx = ref.current?.getContext('2d');
            if (!ctx || !name.trim()) return;
            save(ctx);
            ctx.clearRect(0, 0, 600, 200);
            ctx.font = 'italic 64px serif';
            ctx.fillText(name.trim(), 16, 122, 568);
            emit(ctx);
          }}
        >
          <label>
            {typeLabel}
            <input
              disabled={disabled}
              className="neu-control"
              value={name}
              onChange={(e) => edit(e.target.value)}
            />
          </label>
          <Button type="submit" disabled={disabled || !name.trim()}>
            {applyLabel}
          </Button>
        </form>
      )}
      <div className="neu-signature-pad__actions">
        <Button
          variant="outline"
          type="button"
          disabled={disabled || !count}
          onClick={() => {
            const ctx = ref.current?.getContext('2d'),
              previous = history.current.pop();
            if (ctx && previous) {
              ctx.putImageData(previous, 0, 0);
              setCount(history.current.length);
              emit(ctx);
            }
          }}
        >
          {undoLabel}
        </Button>
        <Button
          variant="outline"
          type="button"
          disabled={disabled || !count}
          onClick={() => {
            history.current = [];
            setCount(0);
            edit('');
            ref.current?.getContext('2d')?.clearRect(0, 0, 600, 200);
            onChange?.(null);
          }}
        >
          {clearLabel}
        </Button>
        {downloadLabel && (
          <Button
            disabled={disabled || !count}
            onClick={() => {
              const canvas = ref.current;
              if (!canvas) return;
              const link = document.createElement('a');
              link.download = 'signature.png';
              link.href = canvas.toDataURL();
              link.click();
            }}
          >
            {downloadLabel}
          </Button>
        )}
      </div>
    </div>
  );
}
