'use client';
import { useId, useState, useRef } from 'react';
import { Button } from './button.js';
import { Icon } from './icons.js';
import { cx, clamp } from './shared.js';
import { useValue } from './use-value.js';
export type UploaderProps = {
  inputId?: string;
  requiredLabel?: string;
  size?: 'sm' | 'md' | 'lg';
  maxFiles?: number;
  allowDuplicates?: boolean;
  readOnly?: boolean;
  required?: boolean;
  invalid?: boolean;
  error?: string;
  clearLabel?: string;
  listLabel?: string;
  retryAriaLabel?: string;
  progressLabel?: string;
  pickerDescription?: string;
  rejectionLabels?: Partial<
    Record<'duplicate' | 'size' | 'count' | 'type', string>
  >;
  label: string;
  dropzone?: boolean;
  dropzoneLabel?: string;
  showPickerText?: boolean;
  accept?: string;
  multiple?: boolean;
  maxBytes?: number;
  disabled?: boolean;
  files?: File[];
  defaultFiles?: File[];
  renderPreview?: (file: File) => React.ReactNode;
  onFiles: (files: File[]) => void;
  onReject?: (files: File[]) => void;
  removeLabel?: string;
  chooseLabel?: string;
  description?: string;
  headline?: string;
  hint?: string;
  failedFiles?: readonly File[];
  onRetry?: (file: File) => void;
  retryLabel?: string;
  summary?: (files: readonly File[]) => string;
  rejectedLabel?: string;
  progress?: number;
};
export function acceptsFile(
  file: Pick<File, 'name' | 'type' | 'size'>,
  accept?: string,
  maxBytes = Infinity,
) {
  if (file.size > maxBytes) return false;
  const formats =
    accept
      ?.toLowerCase()
      .split(',')
      .map((x) => x.trim())
      .filter(Boolean) ?? [];
  return (
    !formats.length ||
    formats.some((format) =>
      format.startsWith('.')
        ? file.name.toLowerCase().endsWith(format)
        : format.endsWith('/*')
          ? file.type.toLowerCase().startsWith(format.slice(0, -1))
          : file.type.toLowerCase() === format,
    )
  );
}
export function Uploader({
  label,
  requiredLabel = 'Required',
  inputId,
  size,
  maxFiles,
  allowDuplicates,
  readOnly,
  required,
  invalid,
  error,
  clearLabel,
  listLabel,
  retryAriaLabel,
  progressLabel,
  pickerDescription,
  rejectionLabels,
  dropzone = true,
  dropzoneLabel,
  showPickerText = true,
  accept,
  multiple = false,
  disabled: inactive = false,
  maxBytes,
  files: controlled,
  defaultFiles,
  renderPreview,
  onFiles,
  onReject,
  removeLabel = 'Remove',
  chooseLabel = multiple ? 'Choose files' : 'Choose file',
  headline,
  hint,
  summary,
  failedFiles = [],
  onRetry,
  retryLabel = 'Retry',
  description = 'Drop a file here or choose it.',
  rejectedLabel = 'File not accepted',
  progress,
}: UploaderProps) {
  const [files, change] = useValue<File[]>(
    { value: controlled, defaultValue: defaultFiles, onValueChange: onFiles },
    [],
  );
  const [drag, over] = useState(false),
    [rejected, reject] = useState<string[]>([]);
  const field = useRef<HTMLInputElement>(null),
    button = useRef<HTMLButtonElement>(null),
    id = useId();
  const disabled = inactive || readOnly;
  const inputID = inputId || id + '-input';
  const hasError = !!(invalid || error || rejected.length);
  const visibleHeadline = headline !== chooseLabel ? headline : undefined;
  const instruction = [visibleHeadline, description].filter(Boolean).join(' ');
  function withDestination(action: string, extra?: string) {
    const parts = new Set([action, extra, label].filter(Boolean));
    return Array.from(parts).join(' · ') || chooseLabel;
  }
  const descriptionIds =
    [
      dropzone && id + '-description',
      !dropzone && pickerDescription && id + '-picker',
      hint && id + '-hint',
      (error || rejected.length > 0) && id + '-error',
      required && id + '-required',
    ]
      .filter(Boolean)
      .join(' ') || undefined;
  function select(input: File[]) {
    if (disabled || !input.length) return;
    const valid: File[] = [],
      invalid: File[] = [];
    const messages: string[] = [];
    const existing = multiple ? files : [];
    for (const file of input) {
      const reason = !acceptsFile(file, accept)
        ? 'type'
        : file.size > (maxBytes ?? Infinity)
          ? 'size'
          : allowDuplicates === false &&
              [...existing, ...valid].some(
                (f) =>
                  f.name === file.name &&
                  f.size === file.size &&
                  f.lastModified === file.lastModified,
              )
            ? 'duplicate'
            : (!multiple && valid.length > 0) ||
                existing.length + valid.length >= (maxFiles ?? Infinity)
              ? 'count'
              : null;
      if (reason) {
        invalid.push(file);
        const message = rejectionLabels?.[reason];
        messages.push(message ? message + ' ' + file.name : file.name);
      } else valid.push(file);
    }
    reject(messages);
    if (invalid.length) onReject?.(invalid);
    if (valid.length) change(multiple ? [...files, ...valid] : valid);
  }
  function choose() {
    if (!disabled) field.current?.click();
  }
  return (
    <div
      className={cx('neu-uploader-host', size && 'neu-uploader-host--' + size)}
    >
      {label && (
        <label htmlFor={inputID} id={id} className="neu-uploader__label">
          {label}
        </label>
      )}
      <input
        aria-label={label ? undefined : chooseLabel}
        hidden={!dropzone}
        tabIndex={-1}
        id={inputID}
        className="neu-uploader__native-input"
        aria-describedby={descriptionIds}
        aria-invalid={hasError}
        aria-required={required}
        ref={field}
        type="file"

        accept={accept}
        multiple={multiple}
        disabled={disabled}
        onChange={(e) => {
          select(Array.from(e.target.files ?? []));
          e.target.value = '';
        }}
      />
      <div
        role="group"
        aria-labelledby={label ? id : undefined}
        aria-label={label ? undefined : chooseLabel}
        className={cx(
          'neu-uploader',
          !dropzone && 'neu-uploader--picker-only',
          disabled && 'neu-uploader--disabled',
          !!files.length && 'neu-uploader--has-files',
          drag && 'neu-uploader--drag-over',
          hasError && 'neu-uploader--error',
        )}
      >
        {dropzone && (
          <>
            <div
              className="neu-uploader__dropzone"
              aria-label={withDestination(instruction, dropzoneLabel)}
              role="button"
              aria-describedby={required ? id + '-required' : undefined}
              aria-disabled={disabled || undefined}
              tabIndex={disabled ? -1 : 0}
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                  e.preventDefault();
                  if (!e.repeat) choose();
                }
              }}
              onClick={choose}
              onDragOver={(e) => {
                e.preventDefault();
                if (!disabled) over(true);
              }}
              onDragLeave={(e) => {
                if (!e.currentTarget.contains(e.relatedTarget as Node | null))
                  over(false);
              }}
              onDrop={(e) => {
                e.preventDefault();
                over(false);
                select(Array.from(e.dataTransfer.files));
              }}
            >
              <div className="neu-uploader__empty-icon" aria-hidden="true">
                <svg
                  width="24"
                  height="24"
                  aria-hidden="true"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.8"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
                  <polyline points="17 8 12 3 7 8" />
                  <line x1="12" y1="3" x2="12" y2="15" />
                </svg>
              </div>
              <div className="neu-uploader__copy">
                {visibleHeadline && (
                  <p className="neu-uploader__headline">{visibleHeadline} </p>
                )}
                <p
                  id={id + '-description'}
                  className="neu-uploader__description"
                >
                  {description}
                </p>
              </div>
            </div>
            <div className="neu-uploader__actions">
              <Button
                size="sm"
                className="neu-uploader__picker-trigger"
                ref={button}
                disabled={disabled}
                aria-label={withDestination(chooseLabel)}
                aria-describedby={descriptionIds}
                onClick={choose}
              >
                {chooseLabel}
              </Button>
            </div>
          </>
        )}
        {!dropzone && (
          <Button
            size="sm"
            type="button"
            className="neu-uploader__picker-trigger"
            aria-label={showPickerText ? undefined : chooseLabel}
            ref={button}
            disabled={disabled}
            aria-describedby={descriptionIds}
            onClick={choose}
          >
            <Icon name="upload" size={14} />
            {showPickerText && chooseLabel}
          </Button>
        )}
        {!dropzone && pickerDescription && (
          <p id={id + '-picker'} className="neu-uploader__description">
            {pickerDescription}
          </p>
        )}
        {required && <span id={id + '-required'}>{requiredLabel}</span>}
        {hint && (
          <p className="neu-uploader__hint" id={id + '-hint'}>
            {hint}
          </p>
        )}
        {(error || rejected.length > 0) && (
          <div id={id + '-error'} role="alert" className="neu-uploader__error">
            {error}
            {rejected.length > 0 && rejectedLabel + ': ' + rejected.join(', ')}
          </div>
        )}
        {progress != null && !!files.length && (
          <div className="neu-uploader__progress">
            <progress
              value={clamp(progress)}
              max={100}
              aria-label={progressLabel || label}
            />
          </div>
        )}
        {!!files.length && (
          <>
            <div className="neu-uploader__summary" role="status">
              <span>{summary?.(files) ?? label + ' · ' + files.length}</span>
            </div>
            <ul className="neu-uploader__list" aria-label={listLabel || label}>
              {files.map((file, i) => (
                <li
                  className={
                    'neu-uploader__item' +
                    (failedFiles.includes(file)
                      ? ' neu-uploader__item--error'
                      : '')
                  }
                  key={i}
                >
                  {renderPreview?.(file)}
                  <div className="neu-uploader__item-main">
                    <span className="neu-uploader__item-name">{file.name}</span>
                    <span className="neu-uploader__item-meta">
                      {file.size} B
                    </span>
                  </div>
                  {onRetry && failedFiles.includes(file) && (
                    <button
                      type="button"
                      className="neu-uploader__retry"
                      disabled={disabled}
                      aria-label={
                        (retryAriaLabel || retryLabel) + ' ' + file.name
                      }
                      onClick={(e) => {
                        e.currentTarget.parentElement
                          ?.querySelector<HTMLButtonElement>(
                            '.neu-uploader__remove',
                          )
                          ?.focus();
                        onRetry(file);
                      }}
                    >
                      {retryLabel}
                    </button>
                  )}
                  <button
                    type="button"
                    className="neu-uploader__remove"
                    disabled={disabled}
                    aria-label={removeLabel + ' ' + file.name}
                    onClick={() => {
                      reject([]);
                      change(files.filter((_, index) => i !== index));
                      button.current?.focus();
                    }}
                  >
                    <svg
                      width="16"
                      height="16"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      aria-hidden="true"
                    >
                      <line x1="18" y1="6" x2="6" y2="18" />
                      <line x1="6" y1="6" x2="18" y2="18" />
                    </svg>
                  </button>
                </li>
              ))}
            </ul>
            {clearLabel && (
              <Button
                size="sm"
                type="button"
                disabled={disabled}
                onClick={() => {
                  reject([]);
                  change([]);
                  button.current?.focus();
                }}
              >
                {clearLabel}
              </Button>
            )}
          </>
        )}
      </div>
    </div>
  );
}
