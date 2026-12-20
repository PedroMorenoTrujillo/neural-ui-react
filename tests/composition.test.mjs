import test from 'node:test';
import assert from 'node:assert/strict';
import { createElement as h } from 'react';
import { renderToString } from 'react-dom/server';
import { OrderList } from '../dist/order-list.js';
import { PickList } from '../dist/pick-list.js';
import { Nav } from '../dist/nav.js';
import { Table } from '../dist/table.js';
import { Select } from '../dist/select.js';
import { TreeSelect } from '../dist/tree-select.js';
import { FilterBuilder } from '../dist/filter-builder.js';
import { InputTags } from '../dist/input-tags.js';
import { Uploader } from '../dist/uploader.js';

test('upload zones preserve the instruction, destination and required hint', () => {
  const render = (dropzoneLabel) =>
    renderToString(h(Uploader, {
      label: 'Invoices',
      headline: 'PDF',
      description: 'Drop a file',
      required: true,
      dropzoneLabel,
      onFiles() {},
    }));
  for (const label of [undefined, 'Invoices']) {
    const markup = render(label);
    assert.match(markup, /aria-label="PDF Drop a file · Invoices"/);
    assert.match(markup, /aria-label="Choose file · Invoices"/);
    assert.match(markup, /role="button" aria-describedby="[^"]+-required"/);
  }
  assert.match(render('Upload'), /aria-label="PDF Drop a file · Upload · Invoices"/);
});

test('required InputTags counts submitted tags, not the editor draft', () => {
  const render = (required, value) =>
    renderToString(h(InputTags, { name: 'tags', label: 'Tags', required, value }));
  const empty = render(true, []);
  assert.match(empty, / required=""/);
  assert.match(empty, / pattern=""/);
  assert.doesNotMatch(empty, / name="tags"/);
  const filled = render(true, ['React']);
  assert.match(filled, / name="tags"[^>]*value="React"/);
  assert.match(filled, /aria-required="true"/);
  assert.doesNotMatch(filled, / (required|pattern)=/);
  assert.doesNotMatch(render(false, []), / (required|pattern)=/);
});

const city = { label: 'Madrid', value: 'm' };
test('selected content resolves the single value on server render', () => {
  for (const Control of [Select, TreeSelect]) {
    const props = {
      label: 'City',
      defaultValue: 'm',
      ...(Control === Select ? { options: [city] } : { nodes: [city] }),
    };
    const markup = renderToString(
      h(Control, {
        ...props,
        slots: { selected: (item) => h('strong', null, item.label) },
      }),
    );
    assert.match(markup, /<strong>Madrid<\/strong>/);
    assert.match(markup, /role="combobox"/);
    assert.match(renderToString(h(Control, props)), /Madrid/);
  }
});
test('table state slots replace only their corresponding content', () => {
  const base = {
    caption: 'Trips',
    rows: [city],
    getRowId: (x) => x.value,
    columns: [{ id: 'city', header: 'City', cell: (x) => x.label }],
  };
  const slots = {
    loading: h('i', null, 'Wait'),
    empty: 'Empty list',
    footer: 'End of list',
    summary: 'Summary',
  };
  const render = (props) =>
    renderToString(h(Table, { ...base, slots, ...props }));
  assert.match(render({}), /Madrid.*End of list.*Summary/);
  assert.match(render({ rows: [] }), /Empty list/);
  assert.match(render({ loading: true, rows: [] }), /<i>Wait<\/i>/);
  const error = render({ slots: { ...slots, error: 'Check connection' } });
  assert.match(error, /Check connection/);
  assert.doesNotMatch(error, /Madrid|Empty list|End of list|Summary/);
});
test('a read-only custom editor receives the same rule and cannot update it', () => {
  let update;
  let changed = false;
  const html = renderToString(
    h(FilterBuilder, {
      fields: ['city'],
      value: [{ field: 'city', op: '=', value: 'm' }],
      readOnly: true,
      onValueChange: () => {
        changed = true;
      },
      renderEditor: (rule, set, locked) => {
        assert.equal(locked, true);
        update = set;
        return h('strong', null, rule.value);
      },
    }),
  );
  assert.match(html, /<strong>m<\/strong>/);
  update('l');
  assert.equal(changed, false);
});

test('Nav identifies the current section without changing ordinary page navigation', () => {
  const links = [
    { label: 'Order', href: '/order' },
    { label: 'Shipping', href: '/order/shipping', currentType: 'location' },
  ];
  for (const [current, expected] of [
    ['/order', 'page'],
    ['/order/shipping', 'location'],
  ]) {
    const markup = renderToString(
      h(Nav, { label: 'Navigation', current, items: links }),
    );
    assert.equal(markup.match(/aria-current=/g)?.length, 1);
    assert.ok(markup.includes('aria-current="' + expected + '"'));
  }
});

test('Nav retains the disabled link name and role without a destination', () => {
  for (const collapsed of [true, false]) {
    const markup = renderToString(
      h(Nav, {
        label: 'Navigation',
        collapsed,
        items: [
          { label: 'Settings', href: '/settings', disabled: true, badge: 2 },
        ],
      }),
    );
    const link = markup.match(/<a\b[^>]*>/)?.[0];
    assert.ok(link);
    assert.match(link, /role="link"/);
    assert.match(link, /aria-disabled="true"/);
    assert.doesNotMatch(link, /\s(?:href|tabindex)=/i);
    if (collapsed) assert.match(link, /aria-label="Settings 2"/);
    else assert.match(markup, />Settings<\/span>/);
  }
});

test('draggable lists keep the handle and move controls active on unselectable items', () => {
  const items = ['Atlas', 'Locked'];
  for (const [List, props] of [
    [OrderList, { label: 'Order', defaultValue: items }],
    [PickList, { labels: ['Source', 'Target'], options: items }],
  ]) {
    const render = (dragDrop) =>
      renderToString(h(List, { ...props, locked: ['Locked'], dragDrop }));
    const html = render(true);
    const grips = [
      ...html.matchAll(/__drag-handle"[^>]*draggable="(true|false)"/g),
    ];
    const options = [...html.matchAll(/__option\b/g)];
    assert.deepEqual(
      grips.map((m) => m[1]),
      ['true', 'true'],
    );
    assert.equal(options.length, 2);
    assert.ok(grips[0].index < options[0].index);
    assert.ok(
      options[0].index < grips[1].index && grips[1].index < options[1].index,
    );
    assert.match(html, /<button[^>]*disabled=""[^>]*>Locked<\/button>/);
    assert.doesNotMatch(html.match(/<button[^>]*aria-label="Up Locked"[^>]*>/)[0], /disabled=/);
    const disabled = renderToString(h(List, { ...props, disabled: true, dragDrop: true }));
    assert.doesNotMatch(disabled, /draggable="true"/);
    assert.doesNotMatch(render(false), /__drag-handle/);
  }
});

test('PickList includes a locked filter hit only in move-all actions', () => {
  const html = renderToString(h(PickList, {
    labels: ['Source', 'Target'],
    options: ['A', 'Locked'],
    locked: ['Locked'],
    filter: true,
    defaultFilterValues: ['Locked', ''],
  }));
  assert.match(html, /<button[^>]*aria-label="Add selected"[^>]*disabled=""/);
  assert.match(html, /<button[^>]*aria-label="Add all"[^>]*>/);
  assert.doesNotMatch(html.match(/<button[^>]*aria-label="Add all"[^>]*>/)[0], /disabled=/);
});
