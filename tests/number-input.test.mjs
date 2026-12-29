import test from 'node:test';
import assert from 'node:assert/strict';
import { createElement as h } from 'react';
import { renderToString } from 'react-dom/server';
import { NumberInput } from '@neural-ui/react/number-input';
import { numericPaste } from '../dist/number-input-paste.js';

test('NumberInput keeps the currency outside the native form value', () => {
  const html = renderToString(
    h(NumberInput, {
      label: 'Importe',
      name: 'price',
      defaultValue: 650,
      max: 1000,
      step: 0.01,
      formatValue: (n) => n.toFixed(2).replace('.', ',') + ' €',
    }),
  );
  assert.match(html, /<input [^>]*type="number"[^>]*value="650"/);
  assert.match(html, /aria-valuetext="650,00 €"/);
  assert.match(html, /aria-hidden="true">650,00 €<\/span>/);
});

test('pasting formatted amounts preserves sign, decimals and unambiguous grouping', () => {
  for (const [source, expected] of [
    ['650,00 €', '650.00'],
    ['$1,234.56', '1234.56'],
    ['1.234,56 €', '1234.56'],
    ['−12 345,60 €', '-12345.60'],
    ['-€2,003.01', '-2003.01'],
    ['1.234.567', '1234567'],
    ['1.234', '1.234'],
    [',75', '.75'],
    ['0', '0'],
    ['5454', '5454'],
    ['-1.2e-3', '-1.2e-3'],
  ])
    assert.equal(numericPaste(source), expected, source);
  for (const text of [
    '',
    'abc',
    '12 34',
    '1.23,00',
    '1..2',
    '1,234,56',
    '1€2',
    '--2',
  ])
    assert.equal(numericPaste(text), null, text);
});
