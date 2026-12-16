import { readFileSync, writeFileSync } from 'node:fs';
import assert from 'node:assert/strict';

const json = (path) => JSON.parse(readFileSync(path, 'utf8'));
const { components, categories, version } = json('dist/catalog.json');
const { publicTokenCount } = json('dist/token-manifest.json');
const { peerDependencies } = json('package.json');
const code = (value) => '`' + value + '`';
const count = (kind) => components.filter((item) => item.kind === kind).length;
const sections = {
  metrics: [
    '| Package | Version | React and React DOM | Catalog entries | Public CSS tokens |',
    '| --- | --- | --- | ---: | ---: |',
    '| @neural-ui/react | ' + code(version) + ' | ' + code(peerDependencies.react) +
      ' | ' + components.length + ' | ' + publicTokenCount + ' |',
  ],
  components: [
    count('component') + ' standalone components, ' + count('family') + ' family entries, ' +
      count('composition') + ' composition parts and ' + count('utility') + ' utilities.',
    '',
    '| Category / Categoría | Exports / Exportaciones |',
    '| --- | --- |',
    ...categories.map(({ id, label }) => {
      const entries = components.filter((entry) => entry.category === id)
        .map(({ name }) => name).sort().map(code);
      assert.ok(entries.length, id);
      return '| ' + label.en + ' / ' + label.es + ' | ' + entries.join(', ') + ' |';
    }),
  ],
};
const source = readFileSync('README.md', 'utf8');
let result = source;
for (const [key, lines] of Object.entries(sections)) {
  const start = '<!-- neural-ui-' + key + ':start -->';
  const end = '<!-- neural-ui-' + key + ':end -->';
  const a = result.indexOf(start);
  const b = result.indexOf(end);
  assert.ok(a >= 0 && b > a, 'Missing README markers for ' + key);
  result = result.slice(0, a) + [start, ...lines, end].join('\n') + result.slice(b + end.length);
}
if (process.argv.includes('--write')) writeFileSync('README.md', result);
else if (source !== result) throw Error('Run npm run docs:sync to update the README');
