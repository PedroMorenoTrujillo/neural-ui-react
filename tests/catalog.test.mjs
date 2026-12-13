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

test('delimited files preserve empty cells and reject malformed quotes or oversized tables', async () => {
  const { readImportFile } = await import('@neural-ui/react/data-importer');
  assert.deepEqual(parseCsv('\ufeffsku,count\n"",4\n"a,b",0'), [
    ['sku', 'count'],
    ['', '4'],
    ['a,b', '0'],
  ]);
  assert.throws(() => parseCsv('a\n"x"tail'));
  assert.throws(() => parseCsv('a\nx"y"'));
  assert.throws(() => parseCsv('a,'.repeat(100)));
  assert.throws(() => parseCsv('a\n'.repeat(5002)));
  assert.deepEqual(
    await readImportFile(new File(['name;count\n"A;1";5'], 'data.csv')),
    [
      ['name', 'count'],
      ['A;1', '5'],
    ],
  );
  assert.deepEqual(
    await readImportFile(new File(['name\tcount\nA\t5'], 'data.tsv')),
    [
      ['name', 'count'],
      ['A', '5'],
    ],
  );
  await assert.rejects(readImportFile(new File(['single'], 'missing.csv')));
});
test('upload filters combine size, file extensions and media type', async () => {
  const { acceptsFile } = await import('@neural-ui/react/uploader');
  const sample = new File(['abc'], 'report.PDF', { type: 'application/pdf' });
  assert(acceptsFile(sample, '.txt, .pdf', 3));
  assert(acceptsFile(sample, 'application/*'));
  assert(!acceptsFile(sample, 'image/*,.txt'));
  assert(!acceptsFile(sample, '.pdf', 2));
});
test('composition-specific indicator options remain visible in public docs', () => {
  const api = matrix.find((r) => r.slug === 'compare-indicator').api;
  for (const name of ['value', 'children', 'label'])
    assert(api.some((p) => p.name === name && !p.required));
});
