import { neuReorder, neuTransfer } from '../dist/drag-drop.js';
import { matchesKeyFilter } from '../dist/key-filter.js';
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { createElement as h } from 'react';
import { renderToString } from 'react-dom/server';
import { NeuralProvider } from '../dist/config.js';
import { Calendar } from '../dist/calendar.js';
import { useUrlState } from '../dist/url-state.js';
import { defineNeuPreset } from '../dist/preset.js';
test('public token manifest includes component fallbacks without exposing internal CSS', () => {
  const data = JSON.parse(readFileSync('dist/token-manifest.json', 'utf8'));
  assert.equal(data.tokens.length, 270);
  const names = new Set(data.tokens.map((item) => item.token));
  assert.equal(names.size, 270);
  for (const item of data.tokens) {
    assert(item.token.startsWith('--neu-'));
    assert(!JSON.stringify(item).includes('--_'));
    defineNeuPreset({ name: 'probe', light: { [item.token]: 'initial' } });
  }
  assert(
    data.tokens
      .find((t) => t.token === '--neu-input-focus-ring')
      .consumedIn.includes('input'),
  );
});
test('calendar inherits locale and zoned reference date with explicit prop overrides', () => {
  const render = (props) =>
    renderToString(
      h(
        NeuralProvider,
        {
          locale: 'es-ES',
          timeZone: 'America/New_York',
          now: Date.parse('2026-03-01T01:00Z'),
        },
        h(Calendar, { month: '2026-02', ...props }),
      ),
    );
  const html = render({});
  assert.match(html, /febrero/i);
  assert.match(html, /aria-current="date"/);
  assert.match(render({ locale: 'en', today: '2026-02-20' }), /February/i);
});
test('URL snapshot comes from the request on the server', () => {
  function Query() {
    const { getParam } = useUrlState('?name=Neural+UI');
    return getParam('name');
  }
  assert.equal(renderToString(h(Query)), 'Neural UI');
});

test('drag proposals preserve identity and never mutate the original lists', () => {
  const a = { id: 1 },
    b = { id: 2 },
    items = Object.freeze([a, b]);
  assert.deepEqual(neuReorder(items, 0, 1), [b, a]);
  assert.deepEqual(neuTransfer(items, [1], 0, 1), {
    item: a,
    source: [b],
    target: [1, a],
  });
  assert.equal(neuTransfer(items, [], 0, 12).item, a);
  assert.equal(neuTransfer(items, [], 2, 0), null);
});
test('whole input patterns are stable for repeated checks', () => {
  const pattern = /^abc$/gy;
  for (let i = 0; i < 2; i++) assert(matchesKeyFilter('abc', pattern));
  for (const [name, text] of Object.entries({
    pint: '123',
    int: '-12',
    pnum: '2.3',
    num: '-1.6',
    money: '1 345,8',
    hex: 'FA',
    email: 'a@b.org',
    alpha: 'A_B',
    alphanum: 'A_B2',
  })) {
    assert(matchesKeyFilter(text, name));
    assert(!matchesKeyFilter(text + '!', name));
  }
});
