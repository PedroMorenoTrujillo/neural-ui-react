import test from 'node:test';
import assert from 'node:assert/strict';
import { createElement as h } from 'react';
import { renderToString } from 'react-dom/server';
import { Tooltip } from '@neural-ui/react/tooltip';
import { Icon } from '@neural-ui/react/icons';

function render(text) {
  const html = renderToString(h(Tooltip, { label: 'Details', text }));
  const description = html.match(/aria-describedby="([^"]+)"/)?.[1];
  assert.ok(description);
  assert.ok(html.includes('id="' + description + '"'));
  assert.match(html, /hidden="" role="tooltip"/);
  return html;
}

test('Tooltip keeps strings as text and exposes its description during SSR', () => {
  assert.match(render('<b>Help</b>'), /&lt;b&gt;Help&lt;\/b&gt;/);
});

test('Tooltip renders a JSX template with icons, images and bound values', () => {
  const html = render(
    h(
      'strong',
      null,
      h(Icon, { name: 'info' }),
      h('img', { alt: 'Logo', src: '/logo.svg', loading: 'lazy' }),
      'File ',
      3,
    ),
  );
  assert.match(html, /<strong>.*<svg.*<img.*Logo.*File .*3<\/strong>/);
});
