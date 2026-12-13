'use client';
import { useState, useRef, useEffect } from 'react';
import { Button } from './button.js';
import { Dialog } from './dialog.js';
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
  locale = 'en',
  rootLabel,
  folderId,
  onFolderChange,
  onRequest,
  readOnly = false,
}: FileManagerProps) {
  const es = locale === 'es',
    root = rootLabel ?? (es ? 'Archivos' : 'Files'),
    canEdit = !readOnly && !!onRequest;
  const [local, change] = useState<string | null>(null),
    [search, filter] = useState(''),
    [name, edit] = useState(''),
    [request, ask] = useState<
      { type: 'create' } | { type: 'rename' | 'remove'; entry: FileEntry }
    >();
  const input = useRef<HTMLInputElement>(null),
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
  function open(next: string | null) {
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
          <Button
            key={f.id}
            variant="ghost"
            aria-current={current === f ? 'page' : undefined}
            ref={f === current ? crumb : undefined}
            onClick={() => open(f.id)}
          >
            {f.name}
          </Button>
        ))}
      </nav>
      {canEdit && (
        <div className="neu-file-manager__actions">
          <Button
            onClick={() => {
              edit('');
              ask({ type: 'create' });
            }}
          >
            {es ? 'Nueva carpeta' : 'New folder'}
          </Button>
          <Button variant="outline" onClick={() => input.current?.click()}>
            {es ? 'Subir archivos' : 'Upload files'}
          </Button>
          <input
            ref={input}
            hidden
            type="file"
            multiple
            onChange={(e) => {
              const selected = Array.from(e.target.files ?? []);
              if (selected.length)
                onRequest({
                  type: 'upload',
                  folderId: folder,
                  files: selected,
                });
              e.target.value = '';
            }}
          />
        </div>
      )}
      <input
        type="search"
        className="neu-control"
        aria-label={searchLabel}
        placeholder={searchLabel}
        value={search}
        onChange={(e) => filter(e.target.value)}
      />
      <div className="neu-data-view__items">
        {entries
          .filter((f) => f.name.toLowerCase().includes(search.toLowerCase()))
          .map((f) => (
            <div
              key={f.id}
              className="neu-data-view__item neu-file-manager__entry"
            >
              <div className="neu-file-manager__identity">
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
                <div className="neu-file-manager__actions">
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
          ))}
      </div>
      <Dialog
        open={canEdit && !!request}
        title={title}
        closeLabel={es ? 'Cerrar' : 'Close'}
        onOpenChange={(v) => {
          if (!v) ask(undefined);
        }}
      >
        {request && (
          <form
            className="neu-file-manager__editor neu-stack"
            onSubmit={(e) => {
              e.preventDefault();
              if (!canEdit || !request) return;
              if (request.type === 'remove') {
                restore.current = true;
                onRequest({
                  type: 'remove',
                  folderId: folder,
                  id: request.entry.id,
                });
              } else if (name.trim() && !duplicate) {
                const common = { folderId: folder, name: name.trim() };
                onRequest(
                  request.type === 'rename'
                    ? { ...common, type: 'rename', id: request.entry.id }
                    : { ...common, type: 'create' },
                );
              } else return;
              ask(undefined);
            }}
          >
            {request.type === 'remove' ? (
              <p>{request.entry.name}</p>
            ) : (
              <label>
                {es ? 'Nombre' : 'Name'}
                <input
                  className="neu-control"
                  required
                  value={name}
                  onChange={(e) => edit(e.target.value)}
                />
              </label>
            )}
            {request.type !== 'remove' && duplicate && (
              <span role="alert">
                {es ? 'Ese nombre ya existe.' : 'That name already exists.'}
              </span>
            )}
            <Button
              type="submit"
              disabled={
                request.type !== 'remove' && (!name.trim() || duplicate)
              }
            >
              {title}
            </Button>
          </form>
        )}
      </Dialog>
    </div>
  );
}
