import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { parseCsv } from '@neural-ui/react/data-importer';
import * as root from '@neural-ui/react';
const matrix = JSON.parse(readFileSync('dist/coverage.json'));
test('all public subpaths resolve independently and match the barrel', async () => {
  assert.equal(matrix.length, 117);
  for (const { slug, symbol, api } of matrix) {
    const entry = await import('@neural-ui/react/' + slug);
    assert.ok(entry[symbol], slug);
    assert.equal(entry[symbol], root[symbol]);
    assert.ok(api.length, slug);
  }
});
test('CSV supports quoted commas, embedded newlines, escaped quotes and invalid rows', () => {
  assert.deepEqual(parseCsv('a,b\r\n"1,2","3""4"\n5,"6\n7"'), [
    ['a', 'b'],
    ['1,2', '3"4'],
    ['5', '6\n7'],
  ]);
  assert.throws(() => parseCsv('a,b\n1'));
  assert.throws(() => parseCsv('"a'));
});

test('mask accepts letters, numeric and alphanumeric slots and reformatting', async () => {
  const { formatMask } = await import('@neural-ui/react/input-mask');
  assert.equal(formatMask('AA-9999', 'AB23x45'), 'AB-2345');
  assert.equal(formatMask('AA-9999', 'AB-2345'), 'AB-2345');
  assert.equal(formatMask('**-99', 'Z2x19'), 'Z2-19');
  assert.equal(formatMask('###-###', '99x8877'), '998-877');
  assert.equal(formatMask('AA-9999', 'ÁÑ'), 'ÁÑ');
});
