'use client';
import { useId, useState, useRef } from 'react';
import { Button } from './button.js';
import { Icon } from './icons.js';
import { cx, clamp } from './shared.js';
import { useValue } from './use-value.js';
export type UploaderProps = {
  label: string;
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
      <span id={id} className="neu-uploader__label">
        {label}
      </span>
      <div
        role="group"
        aria-labelledby={id}
        className={cx(
          'neu-uploader',
          disabled && 'neu-uploader--disabled',
          drag && 'neu-uploader--drag-over',
          !!rejected.length && 'neu-uploader--error',
        )}
      >
        <input
          hidden
          ref={field}
          type="file"
          aria-label={label}
          accept={accept}
          multiple={multiple}
          disabled={disabled}
          onChange={(e) => {
            select(Array.from(e.target.files ?? []));
            e.target.value = '';
          }}
        />
        <div
          className="neu-uploader__dropzone"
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
          <span className="neu-uploader__empty-icon">
            <Icon name="upload" size={24} />
          </span>
          <span id={id + '-description'} className="neu-uploader__description">
            {description}
          </span>
        </div>
        <div className="neu-uploader__actions">
          <Button
            size="sm"
            ref={button}
            disabled={disabled}
            aria-describedby={id + '-description'}
            onClick={choose}
          >
            {chooseLabel}
          </Button>
        </div>
        {rejected.length > 0 && (
          <div role="alert" className="neu-uploader__error">
            {rejectedLabel}: {rejected.join(', ')}
          </div>
        )}
        {progress != null && !!files.length && (
          <progress value={clamp(progress)} max={100} aria-label={label} />
        )}
        {!!files.length && (
          <ul className="neu-uploader__list" aria-label={label}>
            {files.map((file, i) => (
              <li className="neu-uploader__item" key={i}>
                <span className="neu-uploader__item-name">{file.name}</span>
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
        )}
      </div>
    </div>
  );
}
