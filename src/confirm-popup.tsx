'use client';
import { Button } from './button.js';
import { Popover } from './popover.js';
export function ConfirmPopup({
  label,
  question,
  title,
  accept = 'Yes',
  cancel = 'No',
  onConfirm,
}: {
  label: string;
  question: string;
  title?: string;
  accept?: string;
  cancel?: string;
  onConfirm: () => void;
}) {
  return (
    <Popover label={label} confirmation escapeClipping>
      {(close) => (
        <>
          {title && <strong>{title}</strong>}
          <p>{question}</p>
          <div className="neu-confirm-popup__actions">
            <Button
              size="sm"
              tone="neutral"
              className="neu-confirm-popup__reject"
              onClick={close}
            >
              {cancel}
            </Button>
            <Button
              size="sm"
              className="neu-confirm-popup__accept"
              onClick={() => {
                onConfirm();
                close();
              }}
            >
              {accept}
            </Button>
          </div>
        </>
      )}
    </Popover>
  );
}
