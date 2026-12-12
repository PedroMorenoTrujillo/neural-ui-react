'use client';
import { Popover } from './popover.js';
export function ConfirmPopup({
  label,
  question,
  accept = 'Yes',
  cancel = 'No',
  onConfirm,
}: {
  label: string;
  question: string;
  accept?: string;
  cancel?: string;
  onConfirm: () => void;
}) {
  return (
    <Popover label={label}>
      {(close) => (
        <div className="neu-stack">
          {question}
          <div className="neu-row">
            <button type="button" className="neu-action" onClick={close}>
              {cancel}
            </button>
            <button
              type="button"
              className="neu-action"
              onClick={() => {
                onConfirm();
                close();
              }}
            >
              {accept}
            </button>
          </div>
        </div>
      )}
    </Popover>
  );
}
