'use client';
import { useEffect, useState, type ReactNode, type RefObject } from 'react';
import { ModalFrame } from './modal-frame.js';
import { Icon } from './icons.js';
import { Button } from './button.js';
import { useValue } from './use-value.js';
export type TourStep = {
  title: string;
  text: ReactNode;
  target?: RefObject<HTMLElement | null>;
  action?: { label: string; run: () => void };
};
export function Tour({
  label,
  steps,
  next = 'Next',
  previous = 'Back',
  done = 'Finish',
  closeLabel,
  step,
  defaultStep,
  startStep = 0,
  onStepChange,
  onComplete,
  onDismiss,
  disabled = false,
}: {
  label: string;
  steps: readonly TourStep[];
  next?: string;
  previous?: string;
  done?: string;
  closeLabel?: string;
  step?: number;
  defaultStep?: number;
  startStep?: number;
  onStepChange?: (step: number) => void;
  onComplete?: () => void;
  onDismiss?: () => void;
  disabled?: boolean;
}) {
  const [index, set] = useValue(
    { value: step, defaultValue: defaultStep, onValueChange: onStepChange },
    -1,
  );
  const current = steps[index],
    target = current?.target;
  const [rect, measure] = useState<DOMRect>();
  useEffect(() => {
    measure(undefined);
    const node = target?.current;
    if (!node) return;
    node.scrollIntoView({ block: 'nearest', behavior: 'instant' });
    const update = () => measure(node.getBoundingClientRect());
    update();
    const observer = new ResizeObserver(update);
    observer.observe(node);
    window.addEventListener('scroll', update, true);
    window.addEventListener('resize', update);
    return () => {
      observer.disconnect();
      window.removeEventListener('scroll', update, true);
      window.removeEventListener('resize', update);
    };
  }, [target, index]);
  function advance() {
    if (index === steps.length - 1) {
      set(-1);
      onComplete?.();
    } else set(index + 1);
  }
  return (
    <>
      <Button
        disabled={disabled || !steps.length}
        onClick={() =>
          set(Math.max(0, Math.min(steps.length - 1, Math.trunc(startStep))))
        }
      >
        {label}
      </Button>
      {current && target && rect && (
        <div
          aria-hidden="true"
          className="neu-tour__marker"
          style={{
            left: rect.left,
            top: rect.top,
            width: rect.width,
            height: rect.height,
            zIndex: 'var(--neu-z-modal,200)',
          }}
        />
      )}
      <ModalFrame
        className={target && rect ? 'neu-tour neu-tour--target' : 'neu-tour'}
        open={!!current}
        label={current?.title ?? label}
        onOpenChange={(open) => {
          if (!open) {
            set(-1);
            onDismiss?.();
          }
        }}
      >
        <button
          type="button"
          autoFocus
          className="neu-tour__close"
          aria-label={closeLabel ?? 'Close'}
          onClick={() => {
            set(-1);
            onDismiss?.();
          }}
        >
          <Icon name="close" />
        </button>
        {current && (
          <>
            <p className="neu-tour__progress" aria-live="polite">
              {index + 1} / {steps.length}
            </p>
            <h2>{current.title}</h2>
            <p>{current.text}</p>
          </>
        )}
        <div className="neu-tour__actions">
          {' '}
          {current?.action && (
            <Button
              variant="ghost"
              onClick={() => {
                current.action?.run();
                advance();
              }}
            >
              {current.action.label}
            </Button>
          )}
          <Button
            variant="outline"
            disabled={index <= 0}
            onClick={() => set(index - 1)}
          >
            {previous}
          </Button>
          <Button onClick={advance}>
            {index === steps.length - 1 ? done : next}
          </Button>
        </div>
      </ModalFrame>
    </>
  );
}
