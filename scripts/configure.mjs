import { readFileSync, writeFileSync, existsSync, readdirSync } from 'node:fs';
const json = (f) => JSON.parse(readFileSync(f));
const pkg = json('package.json'),
  components = json('docs/angular-v2-catalog.json').components;
const active = components.filter((c) => existsSync('src/' + c.slug + '.tsx'));
const entries = [
  'icons',
  'shared',
  'preset',
  'config',
  'url-state',
  'animate-on-scroll',
  'drag-drop',
  'key-filter',
  'ripple',
  ...active.map((c) => c.slug),
];
const entry = (s) => ({
  types: './dist/' + s + '.d.ts',
  import: './dist/' + s + '.js',
});
pkg.exports = {
  '.': entry('index'),
  './styles.css': './dist/styles.css',
  './styles/tokens.css': './dist/tokens.css',
  './token-manifest.json': './dist/token-manifest.json',
  './catalog.json': './dist/catalog.json',
};
pkg.exports['./coverage.json'] = './dist/coverage.json';
for (const s of entries) pkg.exports['./' + s] = entry(s);
pkg.scripts.build =
  'node scripts/build-catalog.mjs && tsc -p tsconfig.json && node scripts/styles.mjs && node scripts/matrix.mjs';
const styles = readdirSync('styles')
  .filter(
    (x) =>
      /^[a-z].*\.scss$/.test(x) && !['index.scss', 'theme.scss'].includes(x),
  )
  .map((x) => x.slice(0, -5));
for (const s of styles)
  pkg.exports['./styles/' + s + '.css'] = './dist/' + s + '.css';
writeFileSync(
  'styles/index.scss',
  ['theme', ...styles].map((x) => "@use '" + x + "';").join('\n') + '\n',
);
writeFileSync('package.json', JSON.stringify(pkg, null, 2) + '\n');
writeFileSync(
  'src/index.ts',
  entries.map((x) => "export * from './" + x + ".js';").join('\n') + '\n',
);
const previous = json('docs/port-status.json');
const state = Object.fromEntries(
  active.map(({ slug }) => [slug, previous[slug] ?? 'review']),
);
writeFileSync('docs/port-status.json', JSON.stringify(state, null, 2) + '\n');
console.log(active.length, 'entries in review');
