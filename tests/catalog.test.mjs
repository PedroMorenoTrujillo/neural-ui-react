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
