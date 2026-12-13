import test from 'node:test';
import assert from 'node:assert/strict';
import { createElement as h } from 'react';
import { renderToString } from 'react-dom/server';
import { Menu } from '@neural-ui/react/menu';
import { Gallery } from '@neural-ui/react/gallery';
import { Carousel } from '@neural-ui/react/carousel';
import { TreeTable } from '@neural-ui/react/tree-table';
import { Kanban } from '@neural-ui/react/kanban';
import { DashboardGrid } from '@neural-ui/react/dashboard-grid';

test('a nested menu starts closed and skips disabled actions in the tab order', () => {
  const html = renderToString(
    h(Menu, {
      label: 'File',
      items: [
        { id: 'empty', label: 'Empty', disabled: true, onSelect() {} },
        {
          id: 'edit',
          label: 'Edit',
          items: [{ id: 'name', label: 'Rename', onSelect() {} }],
        },
      ],
    }),
  );
  assert.equal(html.match(/tabindex="0"/gi)?.length, 1);
  assert.match(html, /aria-haspopup="menu" aria-expanded="false"/);
  assert.doesNotMatch(html, /Rename/);
});
test('empty image collections have no phantom controls and a bounded initial page', () => {
  assert.equal(renderToString(h(Gallery, { images: [] })), '');
  assert.equal(renderToString(h(Carousel, { slides: [], label: 'Demo' })), '');
  const props = { slides: ['Alpha', 'Bravo'], label: 'Demo', value: 100 };
  const html = renderToString(h(Carousel, props));
  assert.match(html, /Bravo/);
  assert.doesNotMatch(html, /Alpha/);
  assert.equal(renderToString(h(Carousel, props)), html);
});
test('a treegrid does not expose collapsed children in server HTML', () => {
  const html = renderToString(
    h(TreeTable, {
      caption: 'Files',
      headers: ['Path', 'Size'],
      rows: [
        {
          id: 'root',
          label: 'Folder',
          value: 2,
          children: [{ id: 'file', label: 'child.txt', value: 2 }],
        },
      ],
    }),
  );
  assert.match(html, /role="treegrid"/);
  assert.match(html, /aria-level="1"/);
  assert.doesNotMatch(html, /child.txt/);
});
test('a controlled dashboard preserves each card once when its data changes', () => {
  const html = renderToString(
    h(
      DashboardGrid,
      { moveLabels: ['Move A', 'Move B'], value: [1, 1, 7] },
      'First',
      'Second',
    ),
  );
  assert.equal(html.match(/Second/g)?.length, 1);
  assert(html.indexOf('Second') < html.indexOf('First'));
});
test('kanban exposes a named movement action even without a pointer', () => {
  const html = renderToString(
    h(Kanban, {
      columns: ['A', 'B'],
      value: [{ id: 'x', title: 'Review', column: 'A' }],
    }),
  );
  assert.match(html, /aria-label="Move Review"/);
  assert.match(html, /aria-expanded="false"/);
  assert.doesNotMatch(html, /<select/);
});
