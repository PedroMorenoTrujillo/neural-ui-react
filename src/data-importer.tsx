'use client';
import { useRef, useState } from 'react';
import { Uploader } from './uploader.js';
import { Button } from './button.js';
export function parseCsv(text: string, delimiter: ',' | ';' | '\t' = ',') {
  const rows: string[][] = [];
  let row: string[] = [],
    cell = '',
    quoted = false,
    closed = false;
  function push() {
    if (row.length >= 100) throw new RangeError('Column limit');
    row.push(cell);
    cell = '';
    closed = false;
  }
  function end() {
    push();
    if (rows.length >= 5001) throw new RangeError('Row limit');
    if (rows.length && rows[0]!.length !== row.length) throw Error('Row width');
    rows.push(row);
    row = [];
  }
  for (let i = text.charCodeAt(0) === 0xfeff ? 1 : 0; i < text.length; i++) {
    const c = text[i]!;
    if (quoted) {
      if (c !== '"') cell += c;
      else if (text[i + 1] === '"') {
        cell += '"';
        i++;
      } else {
        quoted = false;
        closed = true;
      }
    } else if (c === delimiter) push();
    else if (c === '\n' || c === '\r') {
      if (c === '\r' && text[i + 1] === '\n') i++;
      end();
    } else if (closed) throw Error('Trailing text after quote');
    else if (c === '"') {
      if (cell.length) throw Error('Unexpected quote');
      quoted = true;
    } else cell += c;
  }
  if (quoted) throw Error('Unclosed quote');
  if (cell || row.length || closed) end();
  if (!rows.length) throw Error('Empty CSV');
  return rows;
}
export async function readImportFile(file: File) {
  if (file.size > 5 * 1024 * 1024) throw new RangeError('File limit');
  let rows: string[][];
  if (/\.xlsx$/i.test(file.name)) {
    const { readSheet } = await import('read-excel-file/browser');
    const sheet = await readSheet(file, 1);
    if (sheet.length > 5001 || sheet.some((row) => row.length > 100))
      throw new RangeError('Worksheet limits');
    rows = sheet.map((row) =>
      row.map((cell) =>
        cell instanceof Date ? cell.toISOString() : String(cell ?? ''),
      ),
    );
  } else {
    const text = await file.text(),
      first = text.split(/[\n\r]/, 1)[0]!.replace(/"(?:[^"]|"")*"/g, '');
    rows = parseCsv(
      text,
      /\.tsv$/i.test(file.name)
        ? '\t'
        : first.split(';').length > first.split(',').length
          ? ';'
          : ',',
    );
  }
  if (rows.length < 2 || !rows[0]!.some((x) => x.trim()))
    throw Error('Missing header or data');
  return rows;
}
export type ImportColumn = {
  key: string;
  label: string;
  required?: boolean;
  validate?: (value: string) => string | null;
};
type ImportProps = {
  label: string;
  initialText?: string;
  submit?: string;
  error?: string;
  disabled?: boolean;
  locale?: 'es' | 'en';
  editable?: boolean;
};
export type DataImporterProps = ImportProps &
  (
    | { columns?: undefined; onImport: (rows: string[][]) => void }
    | {
        columns: readonly ImportColumn[];
        onImport: (rows: Record<string, string>[]) => void;
      }
  );
export function DataImporter(props: DataImporterProps) {
  const {
    label,
    initialText = '',
    submit = 'Import',
    error = 'Invalid CSV',
    disabled = false,
    locale = 'en',
    editable = true,
  } = props;
  const [text, set] = useState(initialText),
    [invalid, flag] = useState(false);
  const [data, load] = useState<string[][]>([]),
    [busy, wait] = useState(false),
    [mapping, map] = useState<number[]>([]);
  const generation = useRef(0),
    review = useRef<HTMLDivElement>(null);
  if (!props.columns)
    return (
      <form
        className="neu-stack"
        onSubmit={(e) => {
          e.preventDefault();
          if (disabled) return;
          let rows;
          try {
            rows = parseCsv(text);
          } catch {
            flag(true);
            return;
          }
          flag(false);
          props.onImport(rows);
        }}
      >
        <label className="neu-stack">
          {label}
          <textarea
            className="neu-control"
            rows={4}
            disabled={disabled}
            value={text}
            onChange={(e) => set(e.target.value)}
          />
        </label>
        <Button type="submit" disabled={disabled}>
          {submit}
        </Button>
        {invalid && <span role="alert">{error}</span>}
      </form>
    );
  const { columns, onImport } = props,
    es = locale === 'es';
  async function choose(files: File[]) {
    const version = ++generation.current;
    wait(!!files.length);
    flag(false);
    load([]);
    map([]);
    if (!files[0]) return;
    try {
      const rows = await readImportFile(files[0]);
      if (version !== generation.current) return;
      const header = rows[0]!.map((x) => x.trim().toLowerCase());
      map(
        columns.map((c) =>
          header.findIndex(
            (name) =>
              name === c.key.toLowerCase() || name === c.label.toLowerCase(),
          ),
        ),
      );
      load(rows);
    } catch {
      if (version === generation.current) flag(true);
    } finally {
      if (version === generation.current) wait(false);
    }
  }
  const indexes = mapping.filter((n) => n >= 0);
  const duplicate = new Set(indexes).size !== indexes.length;
  const missing = columns.some((c, i) => c.required && (mapping[i] ?? -1) < 0);
  const rows: Record<string, string>[] = [];
  let issue:
    | { index: number; column: ImportColumn; source: number; reason: string }
    | undefined;
  for (let r = 1; r < data.length; r++) {
    const entries: [string, string][] = [];
    for (const [i, column] of columns.entries()) {
      const source = mapping[i] ?? -1;
      if (source < 0) continue;
      const value = data[r]![source]?.trim() ?? '';
      const reason =
        !value && column.required
          ? es
            ? 'Obligatorio'
            : 'Required'
          : value
            ? column.validate?.(value)
            : null;
      if (reason && !issue) issue = { index: r, column, source, reason };
      entries.push([column.key, value]);
    }
    rows.push(Object.fromEntries(entries));
  }
  const problem = issue;
  return (
    <div className="neu-data-importer" aria-busy={busy}>
      <Uploader
        label={label}
        accept=".csv,.tsv,.xlsx"
        disabled={disabled}
        onReject={() => {
          generation.current++;
          load([]);
          map([]);
          wait(false);
          flag(false);
        }}
        onFiles={choose}
        maxBytes={5 * 1024 * 1024}
        chooseLabel={es ? 'Elegir archivo' : 'Choose file'}
        removeLabel={es ? 'Quitar' : 'Remove'}
        rejectedLabel={
          es ? 'Formato o tamaño no admitido' : 'Unsupported format or size'
        }
        description={
          es
            ? 'Arrastra un archivo o selecciónalo. · Formatos: .csv,.tsv,.xlsx'
            : 'Drop a file or select it. · Formats: .csv,.tsv,.xlsx'
        }
      />
      {invalid && <span role="alert">{error}</span>}
      {busy && (
        <span role="status">{es ? 'Leyendo archivo…' : 'Reading file…'}</span>
      )}
      {!!data.length && (
        <>
          <div className="mapping">
            {columns.map((c, i) => (
              <label key={c.key} className="neu-stack">
                {c.label}
                <select
                  className="neu-control"
                  disabled={disabled}
                  required={c.required}
                  value={mapping[i]}
                  onChange={(e) =>
                    map(
                      mapping.map((v, n) =>
                        n === i ? Number(e.target.value) : v,
                      ),
                    )
                  }
                >
                  <option value={-1}>{es ? 'Sin asignar' : 'Unmapped'}</option>
                  {data[0]!.map((name, j) => (
                    <option key={j} value={j}>
                      {name || '#' + (j + 1)}
                    </option>
                  ))}
                </select>
              </label>
            ))}
          </div>
          {duplicate || missing || !indexes.length ? (
            <span role="alert">
              {es
                ? 'Revisa la asignación de columnas.'
                : 'Check the column mapping.'}
            </span>
          ) : (
            <>
              {problem && (
                <div className="neu-stack">
                  <span role="alert">
                    {es ? 'Fila' : 'Row'} {problem.index + 1} ·{' '}
                    {problem.column.label} · {problem.reason}
                  </span>
                  {editable && (
                    <form
                      key={
                        problem.index +
                        '-' +
                        problem.source +
                        '-' +
                        data[problem.index]![problem.source]
                      }
                      className="neu-stack"
                      onSubmit={(e) => {
                        e.preventDefault();
                        if (disabled) return;
                        const value = String(
                          new FormData(e.currentTarget).get('correction') ?? '',
                        );
                        const updated = [...data],
                          row = [...updated[problem.index]!];
                        row[problem.source] = value;
                        updated[problem.index] = row;
                        load(updated);
                        review.current?.focus();
                      }}
                    >
                      <label className="neu-stack">
                        {es ? 'Corregir' : 'Correct'} {problem.column.label}
                        <input
                          name="correction"
                          className="neu-control"
                          defaultValue={
                            data[problem.index]![problem.source] ?? ''
                          }
                          disabled={disabled}
                        />
                      </label>
                      <Button type="submit" disabled={disabled}>
                        {es ? 'Aplicar corrección' : 'Apply correction'}
                      </Button>
                    </form>
                  )}
                </div>
              )}
              <div
                role="region"
                aria-label={es ? 'Vista previa' : 'Preview'}
                ref={review}
                tabIndex={-1}
                style={{ overflowX: 'auto' }}
              >
                <table>
                  <caption>
                    {es ? 'Vista previa' : 'Preview'} · {rows.length}
                  </caption>
                  <thead>
                    <tr>
                      {columns.map((c) => (
                        <th key={c.key} scope="col">
                          {c.label}
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {rows.slice(0, 5).map((row, i) => (
                      <tr key={i}>
                        {columns.map((c) => (
                          <td key={c.key}>{row[c.key]}</td>
                        ))}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              <Button
                disabled={disabled || !!problem}
                onClick={() => onImport(rows)}
              >
                {submit}
              </Button>
            </>
          )}
        </>
      )}
    </div>
  );
}
