'use client';
import { useState } from 'react';
import { Dialog } from './dialog.js';
export function Tour({
  label,
  steps,
  next = 'Next',
  previous = 'Back',
  done = 'Finish',
  closeLabel,
}: {
  label: string;
  steps: readonly { title: string; text: string }[];
  next?: string;
  previous?: string;
  done?: string;
  closeLabel?: string;
}) {
  const [index, set] = useState(-1),
    step = steps[index];
  return (
    <>
      <button
        className="neu-action"
        type="button"
        disabled={!steps.length}
        onClick={() => set(0)}
      >
        {label}
      </button>
      <Dialog
        title={step?.title ?? label}
        open={!!step}
        closeLabel={closeLabel}
        onOpenChange={() => set(-1)}
        footer={
          <>
            <button
              type="button"
              className="neu-action"
              disabled={index <= 0}
              onClick={() => set(index - 1)}
            >
              {previous}
            </button>
            <button
              type="button"
              className="neu-action"
              onClick={() => set(index + 1 === steps.length ? -1 : index + 1)}
            >
              {index + 1 === steps.length ? done : next}
            </button>
          </>
        }
      >
        <p aria-live="polite">{step?.text}</p>
      </Dialog>
    </>
  );
}
