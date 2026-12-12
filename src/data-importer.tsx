'use client';
import { useState } from 'react';
export function parseCsv(text: string) {
  const rows: string[][] = [];
  let quoted = false,
    cell = '',
    row: string[] = [];
  for (let i = 0; i < text.length; i++) {
    const c = text[i];
    if (c === '"') {
      if (quoted && text[i + 1] === '"') {
        cell += '"';
        i++;
      } else quoted = !quoted;
    } else if (!quoted && c === ',') {
      row.push(cell);
      cell = '';
    } else if (!quoted && (c === '\n' || c === '\r')) {
      if (c === '\r' && text[i + 1] === '\n') i++;
      row.push(cell);
      rows.push(row);
      row = [];
      cell = '';
    } else cell += c;
  }
  if (cell || row.length) rows.push([...row, cell]);
  if (quoted || !rows.length || rows.some((r) => r.length !== rows[0]!.length))
    throw Error('CSV');
  return rows;
}
export function DataImporter({
  label,
  initialText = '',
  submit = 'Import',
  error = 'Invalid CSV',
  onImport,
}: {
  label: string;
  initialText?: string;
  submit?: string;
  error?: string;
  onImport: (rows: string[][]) => void;
}) {
  const [text, set] = useState(initialText),
    [invalid, flag] = useState(false);
  return (
    <form
      className="neu-stack"
      onSubmit={(e) => {
        e.preventDefault();
        let rows;
        try {
          rows = parseCsv(text);
        } catch {
          flag(true);
          return;
        }
        flag(false);
        onImport(rows);
      }}
    >
      <label className="neu-stack">
        {label}
        <textarea
          className="neu-control"
          rows={4}
          value={text}
          onChange={(e) => set(e.target.value)}
        />
      </label>
      <button className="neu-action">{submit}</button>
      {invalid && <span role="alert">{error}</span>}
    </form>
  );
}
