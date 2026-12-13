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
  readOnly,
  children,
}: {
  label: string;
  clearLabel?: string;
  undoLabel?: string;
  typeLabel?: string;
  applyLabel?: string;
  downloadLabel?: string;
  showTyping?: boolean;
  readOnly?: boolean;
  children?: React.ReactNode;
  disabled?: boolean;
  onChange?: (png: string | null) => void;
}) {
  type Drawing = { paths: string[]; typed?: string };
  const blank: Drawing = { paths: [] };
  const [drawing, draw] = useState(blank),
    [name, edit] = useState('');
  const history = useRef<Drawing[]>([]),
    pointer = useRef<number | null>(null),
    path = useRef<SVGPathElement>(null);
  const hasInk = !!(drawing.typed || drawing.paths.length);
  function png(value: Drawing) {
    const canvas = document.createElement('canvas');
    canvas.width = 600;
    canvas.height = 200;
    const ctx = canvas.getContext('2d');
    if (!ctx) return null;
    ctx.lineWidth = 3;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.strokeStyle = ctx.fillStyle = '#142439';
    if (value.typed) {
      ctx.font = 'italic 64px serif';
      ctx.fillText(value.typed, 16, 122, 568);
    }
    for (const d of value.paths) ctx.stroke(new Path2D(d));
    return canvas.toDataURL();
  }
  function save(next: Drawing, remember = true) {
    if (remember) {
      history.current.push(drawing);
      if (history.current.length > 20) history.current.shift();
    }
    draw(next);
    if (onChange) onChange(next.typed || next.paths.length ? png(next) : null);
  }
  function point(e: React.PointerEvent<SVGSVGElement>) {
    const rect = e.currentTarget.getBoundingClientRect();
    const x = (600 * (e.clientX - rect.left)) / rect.width,
      y = (200 * (e.clientY - rect.top)) / rect.height;
    return x.toFixed(2) + ' ' + y.toFixed(2);
  }
  function cancel() {
    pointer.current = null;
    path.current?.removeAttribute('d');
  }
  const writable = !disabled && !readOnly;
  return (
    <div className="neu-signature-pad">
      <div role="group" aria-label={label}>
        <strong>{label}</strong>
        <svg
          tabIndex={-1}
          viewBox="0 0 600 200"
          role="img"
          aria-label={label}
          className={writable ? 'writable' : undefined}
          onPointerDown={(e) => {
            if (!writable || pointer.current !== null || e.button !== 0) return;
            pointer.current = e.pointerId;
            e.currentTarget.setPointerCapture(e.pointerId);
            path.current?.setAttribute('d', 'M' + point(e) + 'l0 0');
          }}
          onPointerMove={(e) => {
            if (!writable || pointer.current !== e.pointerId || !path.current)
              return;
            path.current.setAttribute(
              'd',
              path.current.getAttribute('d') + 'L' + point(e),
            );
          }}
          onPointerUp={(e) => {
            if (pointer.current !== e.pointerId) return;
            const d = path.current?.getAttribute('d');
            cancel();
            if (writable && d)
              save({ ...drawing, paths: [...drawing.paths, d] });
          }}
          onPointerCancel={(e) => {
            if (pointer.current === e.pointerId) cancel();
          }}
          onLostPointerCapture={(e) => {
            if (pointer.current === e.pointerId) cancel();
          }}
        >
          {drawing.typed && (
            <text
              x="16"
              y="122"
              fontSize="64"
              fontFamily="serif"
              fontStyle="italic"
              fill="#142439"
              textLength={drawing.typed.length > 18 ? 568 : undefined}
              lengthAdjust="spacingAndGlyphs"
            >
              {drawing.typed}
            </text>
          )}
          <g
            fill="none"
            stroke="#142439"
            strokeWidth="3"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            {drawing.paths.map((d, i) => (
              <path key={i} d={d} />
            ))}
            <path ref={path} />
          </g>
        </svg>
        {!readOnly && (
          <>
            {typeLabel && (
              <form
                className={
                  showTyping
                    ? 'neu-signature-pad__type'
                    : 'neu-signature-pad__type neu-signature-pad__type--keyboard'
                }
                onSubmit={(e) => {
                  e.preventDefault();
                  if (name.trim() && !disabled)
                    save({ paths: [], typed: name.trim() });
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
            <div className="actions neu-signature-pad__actions">
              <Button
                type="button"
                variant="outline"
                disabled={disabled || !hasInk}
                onClick={() => save(history.current.pop() ?? blank, false)}
              >
                {undoLabel}
              </Button>
              <Button
                type="button"
                variant="outline"
                disabled={disabled || !hasInk}
                onClick={() => {
                  history.current = [];
                  edit('');
                  save(blank, false);
                }}
              >
                {clearLabel}
              </Button>
              {downloadLabel && (
                <Button
                  disabled={disabled || !hasInk}
                  onClick={() => {
                    const data = png(drawing);
                    if (!data) return;
                    const link = document.createElement('a');
                    link.download = 'signature.png';
                    link.href = data;
                    link.click();
                  }}
                >
                  {downloadLabel}
                </Button>
              )}
              {children}
            </div>
          </>
        )}
      </div>
    </div>
  );
}
