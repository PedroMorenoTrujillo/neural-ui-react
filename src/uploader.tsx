'use client';
import { useId, useState, useRef } from 'react';
import { Button } from './button.js';
import { Icon } from './icons.js';
import { cx, clamp } from './shared.js';
import { useValue } from './use-value.js';
export type UploaderProps = {
  label: string;
  dropzone?: boolean;
  accept?: string;
  multiple?: boolean;
  maxBytes?: number;
  disabled?: boolean;
  files?: File[];
  defaultFiles?: File[];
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
  dropzone = true,
  accept,
  multiple = false,
  disabled = false,
  maxBytes,
  files: controlled,
  defaultFiles,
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
  function select(input: File[]) {
    if (disabled || !input.length) return;
    const valid: File[] = [],
      invalid: File[] = [];
    for (const file of input) {
      if ((multiple || !valid.length) && acceptsFile(file, accept, maxBytes))
        valid.push(file);
      else invalid.push(file);
    }
    reject(invalid.map((f) => f.name));
    if (invalid.length) onReject?.(invalid);
    if (valid.length) change(multiple ? [...files, ...valid] : valid);
  }
  function choose() {
    if (!disabled) field.current?.click();
  }
  return (
    <div className="neu-uploader-host">
      {label && (
        <label htmlFor={id + '-input'} id={id} className="neu-uploader__label">
          {label}
        </label>
      )}
      <input
        aria-label={label ? undefined : chooseLabel}
        hidden={!dropzone}
        tabIndex={-1}
        id={id + '-input'}
        className="neu-uploader__native-input"
        aria-describedby={
          [dropzone && id + '-description', hint && id + '-hint']
            .filter(Boolean)
            .join(' ') || undefined
        }
        aria-invalid={!!rejected.length}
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
          !!rejected.length && 'neu-uploader--error',
        )}
      >
        {dropzone && (
          <>
            <div
              className="neu-uploader__dropzone"
              role="button"
              aria-labelledby={[id + '-copy', label && id]
                .filter(Boolean)
                .join(' ')}
              aria-describedby={hint ? id + '-hint' : undefined}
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
                <Icon name="upload" size={24} />
              </div>
              <div id={id + '-copy'} className="neu-uploader__copy">
                {headline && headline !== chooseLabel && (
                  <p className="neu-uploader__headline">{headline}</p>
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
                aria-describedby={
                  [dropzone && id + '-description', hint && id + '-hint']
                    .filter(Boolean)
                    .join(' ') || undefined
                }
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
            icon="upload"
            ref={button}
            disabled={disabled}
            aria-describedby={hint ? id + '-hint' : undefined}
            onClick={choose}
          >
            {chooseLabel}
          </Button>
        )}
        {hint && (
          <p className="neu-uploader__hint" id={id + '-hint'}>
            {hint}
          </p>
        )}
        {rejected.length > 0 && (
          <div role="alert" className="neu-uploader__error">
            {rejectedLabel}: {rejected.join(', ')}
          </div>
        )}
        {progress != null && !!files.length && (
          <div className="neu-uploader__progress">
            <progress value={clamp(progress)} max={100} aria-label={label} />
          </div>
        )}
        {!!files.length && (
          <>
            <div className="neu-uploader__summary" role="status">
              <span>{summary?.(files) ?? label + ' · ' + files.length}</span>
            </div>
            <ul className="neu-uploader__list" aria-label={label}>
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
                      aria-label={retryLabel + ' ' + file.name}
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
                    {removeLabel}
                  </button>
                </li>
              ))}
            </ul>
          </>
        )}
      </div>
    </div>
  );
}
