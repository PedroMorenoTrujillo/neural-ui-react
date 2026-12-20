import assert from 'node:assert/strict';
import test from 'node:test';
import { readFileSync } from 'node:fs';
import { createElement as h } from 'react';
import { renderToString } from 'react-dom/server';
import {
  Button,
  Dialog,
  Table,
  Select,
  CodeBlock,
  Listbox,
  ToastContainer,
  VirtualList,
} from '../dist/index.js';
const read = (x) =>
  JSON.parse(readFileSync(new URL(x, import.meta.url), 'utf8'));
test('catalog preserves all pages and maps them to React entry points', () => {
  let original = read('../docs/angular-v2-catalog.json'),
    react = read('../dist/catalog.json');
  assert.deepEqual(
    react.components.map((x) => x.slug),
    original.components.map((x) => x.slug),
  );
  assert.equal(
    read('../docs/coverage.json').filter((x) => x.reactStatus === 'pilot').length,
    3,
  );
  assert.equal(react.components.length, 117);
  const matrix = read('../dist/coverage.json');
  assert.equal(matrix.length, react.components.length);
  for (const [index, item] of react.components.entries()) {
    const row = matrix[index];
    assert.equal(item.slug, row.slug);
    assert.equal(item.entrypoint, '@neural-ui/react/' + row.slug);
    assert.equal(item.entrypoint, row.source);
    assert.equal(item.name, row.symbol);
    assert.equal(item.kind, row.kind);
    for (const key of ['angular', 'reactStatus']) {
      assert.ok(!(key in item) && !(key in row));
    }
  }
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

test('a populated Select floats its label on the server before focus', () => {
  const props = {
    label: 'Región',
    options: [{ value: 'es', label: 'España' }],
  };
  for (const selection of [
    { value: 'es' },
    { defaultValue: 'es' },
    { multiple: true, value: ['es'] },
  ]) {
    const html = renderToString(h(Select, { ...props, ...selection }));
    assert.match(html, /neu-select--filled/);
    assert.match(html, /España/);
  }
  assert.doesNotMatch(renderToString(h(Select, props)), /neu-select--filled/);
});

test('documentation tables associate row labels without converting ordinary cells', () => {
  const html = renderToString(
    h(Table, {
      caption: 'Tokens',
      rows: [{ id: 'radius', value: '10px' }],
      getRowId: (row) => row.id,
      columns: [
        { id: 'id', header: 'Token', rowHeader: true, cell: (row) => row.id },
        { id: 'value', header: 'Valor', cell: (row) => row.value },
      ],
    }),
  );
  assert.match(html, /<th scope="row"[^>]*>radius<\/th>/);
  assert.match(html, /<td[^>]*>10px<\/td>/);
});

test('code blocks support the v2 density scale and the previous alias', () => {
  for (const density of ['compact', 'normal', 'relaxed', 'comfortable']) {
    const html = renderToString(h(CodeBlock, { code: 'example', density }));
    assert.ok(
      html.includes(
        'neu-code-block--density-' +
          (density === 'comfortable' ? 'relaxed' : density),
      ),
    );
  }
});

test('refreshing a listbox keeps loaded options available and announces busy state', () => {
  const markup = renderToString(
    h(Listbox, {
      label: 'Destino',
      loading: true,
      options: [{ label: 'Madrid', value: 'mad' }],
    }),
  );
  assert.match(markup, /aria-busy="true"/);
  assert.match(markup, /role="option"[^>]*>[\s\S]*Madrid/);
  const empty = renderToString(
    h(Listbox, {
      label: 'Destino',
      loading: true,
      loadingLabel: 'Cargando',
      options: [],
    }),
  );
  assert.match(empty, /Cargando/);
});

test('toast text uses paragraphs without nesting block content in a paragraph', () => {
  const toast = (message) =>
    renderToString(
      h(ToastContainer, {
        items: [{ id: 'notice', title: 'Workspace', message }],
        onDismiss: () => {},
      }),
    );
  assert.match(
    toast('Saved'),
    /<p class="neu-toast__title">Workspace<\/p><p class="neu-toast__message">Saved<\/p>/,
  );
  assert.match(
    toast(h('div', null, 'Details')),
    /<div class="neu-toast__message"><div>Details<\/div><\/div>/,
  );
});

test('VirtualList owns scroll positioning when replacing virtual rows', () => {
  const html = renderToString(h(VirtualList, {
    items: Array.from({ length: 200 }, (_, i) => i),
    height: 288,
    rowHeight: 48,
    label: 'Projects',
    getKey: id => id,
    renderItem: id => String(id),
  }));
  assert.match(html, /class="neu-virtual-list__viewport"[^>]*overflow-anchor:none/);
});
