'use client';
import { useNeuralConfig } from './config.js';

import { useState, useRef, useEffect } from 'react';
import { Button } from './button.js';
import { DataView } from './data-view.js';
import { Input } from './input.js';
import { Uploader } from './uploader.js';
import { Fragment } from 'react';
export type FileEntry = {
  id: string;
  name: string;
  children?: readonly FileEntry[];
  file?: File;
};
export type FileRequest = { folderId: string | null } & (
  | { type: 'create'; name: string }
  | { type: 'upload'; files: File[] }
  | { type: 'rename'; id: string; name: string }
  | { type: 'remove'; id: string }
);
export type FileManagerProps = {
  files: readonly FileEntry[];
  back?: string;
  onOpen: (file: FileEntry) => void;
  readOnly?: boolean;
  rootLabel?: string;
  folderId?: string | null;
  onFolderChange?: (id: string | null) => void;
  onRequest?: (request: FileRequest) => void;
  locale?: 'es' | 'en';
};
function findPath(files: readonly FileEntry[], id: string): FileEntry[] | null {
  for (const f of files) {
    if (!f.children) continue;
    if (f.id === id) return [f];
    const child = findPath(f.children, id);
    if (child) return [f, ...child];
  }
  return null;
}
export function FileManager({
  files,
  back,
  onOpen,
  locale: localeProp,
  rootLabel,
  folderId,
  onFolderChange,
  onRequest,
  readOnly = false,
}: FileManagerProps) {
  const config = useNeuralConfig();
  const locale =
    localeProp ?? (config.locale?.toLowerCase().startsWith('es') ? 'es' : 'en');

  const es = locale === 'es',
    root = rootLabel ?? (es ? 'Archivos' : 'Files'),
    canEdit = !readOnly && !!onRequest;
  const [local, change] = useState<string | null>(null),
    [search, filter] = useState(''),
    [name, edit] = useState(''),
    [request, ask] = useState<
      | { type: 'create' | 'upload' }
      | { type: 'rename' | 'remove'; entry: FileEntry }
    >();
  const [uploads, setFiles] = useState<File[]>([]),
    editor = useRef<HTMLDivElement>(null),
    origin = useRef<HTMLElement | null>(null),
    crumb = useRef<HTMLButtonElement>(null),
    restore = useRef(false);
  const id = folderId === undefined ? local : folderId,
    path = id ? (findPath(files, id) ?? []) : [],
    current = path.at(-1),
    entries = current?.children ?? files;
  const folder = current?.id ?? null;
  useEffect(() => {
    if (restore.current) {
      crumb.current?.focus();
      restore.current = false;
    }
  }, [folder, request]);
  useEffect(() => {
    if (!request || !canEdit) return;
    origin.current = document.activeElement as HTMLElement;
    editor.current
      ?.querySelector<HTMLElement>(
        'input:not([type=hidden]):not([type=file]),button:not(:disabled)',
      )
      ?.focus();
  }, [request, canEdit]);
  function cancel() {
    ask(undefined);
    setFiles([]);
    if (origin.current?.isConnected) origin.current.focus();
    else crumb.current?.focus();
  }
  function submit() {
    if (!request || !onRequest || !canEdit) return;
    if (request.type === 'remove') {
      restore.current = true;
      onRequest({ type: 'remove', folderId: folder, id: request.entry.id });
    } else if (request.type === 'upload') {
      if (!uploads.length) return;
      onRequest({ type: 'upload', folderId: folder, files: uploads });
    } else if (name.trim() && !duplicate) {
      const common = { folderId: folder, name: name.trim() };
      onRequest(
        request.type === 'rename'
          ? { ...common, type: 'rename', id: request.entry.id }
          : { ...common, type: 'create' },
      );
    } else return;
    cancel();
  }
  function open(next: string | null) {
    ask(undefined);
    setFiles([]);
    restore.current = true;
    filter('');
    if (folderId === undefined) change(next);
    onFolderChange?.(next);
  }
  const title =
    request?.type === 'remove'
      ? es
        ? 'Eliminar'
        : 'Delete'
      : request?.type === 'rename'
        ? es
          ? 'Renombrar'
          : 'Rename'
        : es
          ? 'Nueva carpeta'
          : 'New folder';
  const duplicate = entries.some(
    (f) =>
      f.name.toLocaleLowerCase() === name.trim().toLocaleLowerCase() &&
      !(request?.type === 'rename' && request.entry.id === f.id),
  );
  const searchLabel = es ? 'Buscar en esta carpeta' : 'Search this folder';
  return (
    <div className="neu-file-manager">
      <nav aria-label={back ?? root} className="neu-file-manager__trail">
        <Button
          variant="ghost"
          ref={!current ? crumb : undefined}
          aria-current={!current ? 'page' : undefined}
          onClick={() => open(null)}
        >
          {root}
        </Button>
        {path.map((f) => (
          <Fragment key={f.id}>
            <span aria-hidden="true">/</span>
            <Button
              variant="ghost"
              aria-current={current === f ? 'page' : undefined}
              ref={f === current ? crumb : undefined}
              onClick={() => open(f.id)}
            >
              {f.name}
            </Button>
          </Fragment>
        ))}
      </nav>
      {canEdit && (
        <div className="actions neu-file-manager__actions">
          <Button
            onClick={() => {
              edit('');
              ask({ type: 'create' });
            }}
          >
            {es ? 'Nueva carpeta' : 'New folder'}
          </Button>

          <Button
            variant="outline"
            onClick={() => {
              setFiles([]);
              ask({ type: 'upload' });
            }}
          >
            {es ? 'Subir archivos' : 'Upload files'}
          </Button>
        </div>
      )}
      {canEdit && request && (
        <div
          ref={editor}
          className="editor neu-file-manager__editor"
          role="group"
          aria-label={
            request.type === 'upload'
              ? es
                ? 'Subir archivos'
                : 'Upload files'
              : title
          }
          onKeyDown={(e) => {
            if (e.key === 'Escape') {
              e.preventDefault();
              e.stopPropagation();
              cancel();
            } else if (
              e.key === 'Enter' &&
              e.target instanceof HTMLInputElement &&
              !e.nativeEvent.isComposing &&
              e.target.type === 'text'
            ) {
              e.preventDefault();
              submit();
            }
          }}
        >
          {request.type === 'upload' ? (
            <Uploader
              multiple
              label={es ? 'Archivos' : 'Files'}
              files={uploads}
              onFiles={setFiles}
              chooseLabel={es ? 'Elegir archivos' : 'Choose files'}
              removeLabel={es ? 'Quitar' : 'Remove'}
              description={
                es ? 'Arrastra o elige archivos.' : 'Drop or choose files.'
              }
            />
          ) : request.type === 'remove' ? (
            <strong>
              {es ? '¿Eliminar este elemento?' : 'Remove this item?'}{' '}
              {request.entry.name}
            </strong>
          ) : (
            <Input
              staticLabel
              label={es ? 'Nombre' : 'Name'}
              value={name}
              onChange={(e) => edit(e.target.value)}
              required
              error={
                duplicate
                  ? es
                    ? 'Ese nombre ya existe.'
                    : 'That name already exists.'
                  : undefined
              }
            />
          )}
          <div className="actions neu-file-manager__actions">
            <Button
              disabled={
                request.type === 'upload'
                  ? !uploads.length
                  : request.type !== 'remove' && (!name.trim() || duplicate)
              }
              onClick={submit}
            >
              {es ? 'Confirmar' : 'Confirm'}
            </Button>
            <Button variant="outline" onClick={cancel}>
              {es ? 'Cancelar' : 'Cancel'}
            </Button>
          </div>
        </div>
      )}
      <DataView
        items={entries.filter((f) =>
          f.name.toLowerCase().includes(search.toLowerCase()),
        )}
        getKey={(f) => f.id}
        label={root}
        emptyLabel={es ? 'Sin resultados' : 'No results'}
        viewSwitcher={false}
        search={{ label: searchLabel, value: search, onValueChange: filter }}
        renderItem={(f) => (
          <div className="entry neu-file-manager__entry">
            <div className="identity neu-file-manager__identity">
              <small>
                {f.children
                  ? es
                    ? 'Carpeta'
                    : 'Folder'
                  : es
                    ? 'Archivo'
                    : 'File'}
              </small>
              <Button
                variant="ghost"
                onClick={() => (f.children ? open(f.id) : onOpen(f))}
              >
                {f.name}
              </Button>
            </div>
            {canEdit && (
              <div className="actions neu-file-manager__actions">
                <Button
                  size="sm"
                  variant="outline"
                  aria-label={(es ? 'Renombrar ' : 'Rename ') + f.name}
                  onClick={() => {
                    edit(f.name);
                    ask({ type: 'rename', entry: f });
                  }}
                >
                  {es ? 'Renombrar' : 'Rename'}
                </Button>
                <Button
                  size="sm"
                  variant="ghost"
                  aria-label={(es ? 'Eliminar ' : 'Delete ') + f.name}
                  onClick={() => ask({ type: 'remove', entry: f })}
                >
                  {es ? 'Eliminar' : 'Delete'}
                </Button>
              </div>
            )}
          </div>
        )}
      />
    </div>
  );
}
