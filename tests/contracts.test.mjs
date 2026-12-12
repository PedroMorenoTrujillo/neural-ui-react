import assert from 'node:assert/strict';
import test from 'node:test';
import { readFileSync } from 'node:fs';
import { createElement as h } from 'react';
import { renderToString } from 'react-dom/server';
import { Button, Dialog, Table } from '../dist/index.js';
const read = (x) =>
  JSON.parse(readFileSync(new URL(x, import.meta.url), 'utf8'));
test('every page is retained and incomplete components stay explicit', () => {
  let original = read('../docs/angular-v2-catalog.json'),
    react = read('../dist/catalog.json');
  assert.deepEqual(
    react.components.map((x) => x.slug),
    original.components.map((x) => x.slug),
  );
  assert.equal(
    react.components.filter((x) => x.reactStatus === 'pilot').length,
    3,
  );
  assert.equal(react.components.length, 117);
});
test('button is safe in forms by default and exposes pending state', () => {
  const text = renderToString(h(Button, { loading: true }, 'Save'));
  assert.match(text, /type="button"/);
  assert.match(text, /disabled/);
  assert.match(text, /aria-busy="true"/);
});
test('dialog creates an accessible stable server-rendered label without opening on SSR', () => {
  const text = renderToString(
    h(Dialog, { open: true, onOpenChange() {}, title: 'Order' }, 'Details'),
  );
  assert.match(text, /<dialog/);
  assert.match(text, /aria-labelledby/);
  assert.doesNotMatch(text, /<dialog[^>]+ open/);
});
test('sorted orders expose correct semantic sort and do not mutate inputs', () => {
  const rows = Object.freeze([
    { id: 1, value: 20 },
    { id: 2, value: 4 },
  ]);
  const text = renderToString(
    h(Table, {
      rows,
      columns: [
        {
          id: 'value',
          header: 'Value',
          cell: (r) => r.value,
          compare: (a, b) => a.value - b.value,
        },
      ],
      getRowId: (r) => r.id,
      caption: 'Orders',
      defaultSort: { column: 'value', direction: 'ascending' },
    }),
  );
  assert.match(text, /<caption>Orders/);
  assert.match(text, /aria-sort="ascending"/);
  assert.ok(text.indexOf('>4<') < text.indexOf('>20<'));
  assert.equal(rows[0].value, 20);
});
