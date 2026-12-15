import { readFileSync } from 'node:fs';
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createElement as h } from 'react';
import { renderToStaticMarkup as render } from 'react-dom/server';
import { Icon, IconProvider } from '../dist/icons.js';

// Core v2.5.0, icon-outlet-internal/neu-icon-fallbacks.ts
const { paths, glyphs, aliases } = JSON.parse(
  readFileSync(new URL('./v2-icons.json', import.meta.url)),
);
test('every v2 structural path, semantic fallback and React alias resolves', () => {
  // The text pencil in 2.5.0 was replaced with the Neural Icons outline.
  const currentPaths = {
    ...paths,
    'list-ordered': 'M7 9l4-3v12M7 18h8m3 0h.01',
    edit: 'M4.25 19.75 5 15.5 15.9 4.6a1.9 1.9 0 0 1 2.7 0l.8.8a1.9 1.9 0 0 1 0 2.7L8.5 19l-4.25.75ZM14.5 6l3.5 3.5M4.75 15.75 8.25 19.25',
  };
  const keys = new Set([...Object.keys(paths), ...Object.keys(glyphs)]);
  assert.equal(keys.size, 42);
  for (const name of keys) {
    const html = render(h(Icon, { name }));
    assert(html.includes('aria-hidden="true"'), name);
    assert(
      html.includes(
        currentPaths[name]
          ? 'd="' + currentPaths[name] + '"'
          : '>' + glyphs[name] + '<',
      ),
      name,
    );
  }
  for (const [alias, name] of Object.entries(aliases))
    assert.equal(render(h(Icon, { name: alias })), render(h(Icon, { name })));
  assert.equal(render(h(Icon, { name: 'constructor' })), '');
});
test('preserves the resolver signature, accessible label and contextual stroke', () => {
  const props = {
    name: 'confirm',
    size: 19,
    label: 'Confirmed',
    strokeWidth: 1.75,
  };
  const html = render(
    h(
      IconProvider,
      {
        value: (key, size, context) => {
          assert.equal(key, 'confirm');
          assert.equal(size, 19);
          assert.deepEqual(context, {
            key,
            size,
            label: 'Confirmed',
            strokeWidth: 1.75,
          });
          return '✓';
        },
      },
      h(Icon, props),
    ),
  );
  assert.match(html, /role="img" aria-label="Confirmed"/);
  assert(!html.includes('<svg'));
  assert(render(h(Icon, props)).includes('stroke-width="1.75"'));
});

test('controls render the v2 icon for each action and keep accessible button names', async () => {
  const { InlineEditor } = await import('../dist/inline-editor.js');
  const { Button } = await import('../dist/button.js');
  const { Alert } = await import('../dist/alert.js');
  const { EmptyState } = await import('../dist/empty-state.js');
  const { Calendar } = await import('../dist/calendar.js');
  const edit = render(
    h(InlineEditor, { label: 'Office', value: 'Atlas', startInEdit: true }),
  );
  for (const [name, key] of [
    ['Save', 'confirm'],
    ['Cancel', 'close'],
  ]) {
    assert.ok(edit.includes('aria-label="' + name + '"'));
    assert.ok(edit.includes('d="' + paths[key] + '"'));
  }
  for (const [size, width] of [
    ['sm', 14],
    ['md', 16],
    ['lg', 18],
  ]) {
    const button = render(h(Button, { size, icon: 'add' }, 'Add'));
    assert.ok(button.includes('width="' + width + '"'));
    assert.ok(button.includes(paths.add));
  }
  for (const [tone, key] of [
    ['info', 'status-info'],
    ['warning', 'status-warning'],
    ['success', 'status-success'],
    ['danger', 'status-error'],
  ]) {
    assert.ok(
      render(h(Alert, { tone }, 'Message')).includes('>' + glyphs[key] + '<'),
    );
  }
  const calendar = render(h(Calendar, { month: '2026-10' }));
  assert.ok(
    calendar.includes('m15 18-6-6 6-6') && calendar.includes('m9 18 6-6-6-6'),
  );
  assert.ok(
    render(h(EmptyState, { title: 'Empty' })).includes(
      'M4 4h16v16H4z M4 13h5l1 3h4l1-3h5',
    ),
  );
  assert.ok(
    !render(h(EmptyState, { title: 'Empty', icon: null })).includes('<svg'),
  );
});
