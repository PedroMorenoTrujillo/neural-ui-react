'use client';
import { useRef, useState } from 'react';
export function SignaturePad({
  label,
  clearLabel = 'Clear',
  undoLabel = 'Undo',
  typeLabel,
  applyLabel = 'Apply',
  onChange,
}: {
  label: string;
  clearLabel?: string;
  undoLabel?: string;
  typeLabel?: string;
  applyLabel?: string;
  onChange?: (png: string | null) => void;
}) {
  const ref = useRef<HTMLCanvasElement>(null),
    pointer = useRef<number | null>(null);
  const history = useRef<ImageData[]>([]),
    [name, edit] = useState(''),
    [count, setCount] = useState(0);
  function save(ctx: CanvasRenderingContext2D) {
    history.current.push(ctx.getImageData(0, 0, 600, 240));
    if (history.current.length > 20) history.current.shift();
    setCount(history.current.length);
  }
  function emit(ctx: CanvasRenderingContext2D) {
    onChange?.(
      ctx.getImageData(0, 0, 600, 240).data.some((x) => x)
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
    <div className="neu-stack">
      <canvas
        ref={ref}
        width={600}
        height={240}
        style={{
          width: '100%',
          maxWidth: 360,
          background: 'white',
          touchAction: 'none',
          border: '1px solid var(--neu-border)',
        }}
        aria-label={label}
        onPointerDown={(e) => {
          if (pointer.current !== null || e.button !== 0) return;
          pointer.current = e.pointerId;
          e.currentTarget.setPointerCapture(e.pointerId);
          point(e, true);
        }}
        onPointerMove={(e) => {
          if (pointer.current === e.pointerId) point(e);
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
          onSubmit={(e) => {
            e.preventDefault();
            const ctx = ref.current?.getContext('2d');
            if (!ctx || !name.trim()) return;
            save(ctx);
            ctx.clearRect(0, 0, 600, 240);
            ctx.font = 'italic 64px serif';
            ctx.fillText(name.trim(), 16, 140, 568);
            emit(ctx);
          }}
        >
          <label>
            {typeLabel}
            <input
              className="neu-control"
              value={name}
              onChange={(e) => edit(e.target.value)}
            />
          </label>
          <button className="neu-action" disabled={!name.trim()}>
            {applyLabel}
          </button>
        </form>
      )}
      <button
        type="button"
        className="neu-action"
        aria-disabled={!count}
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
      </button>
      <button
        type="button"
        className="neu-action"
        onClick={() => {
          history.current = [];
          setCount(0);
          edit('');
          ref.current?.getContext('2d')?.clearRect(0, 0, 600, 240);
          onChange?.(null);
        }}
      >
        {clearLabel}
      </button>
    </div>
  );
}
