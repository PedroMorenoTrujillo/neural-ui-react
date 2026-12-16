import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const root = fileURLToPath(new URL('../', import.meta.url));
const dir = mkdtempSync(join(root, '.package-check-'));
const run = (bin, args) => execFileSync(bin, args, { cwd: root, encoding: 'utf8' });
try {
  const [archive] = JSON.parse(run('npm', [
    'pack', '--json', '--ignore-scripts', '--offline', '--pack-destination', dir,
  ]));
  const file = join(dir, archive.filename);
  const files = new Set(archive.files.map(({ path }) => path));
  const top = ['README.md', 'LICENSE', 'CHANGELOG.md', 'package.json'];
  for (const name of top) assert.ok(files.has(name), name);
  for (const path of files) {
    assert.ok(top.includes(path) || /^dist\/[\w-]+\.(?:js|d\.ts|css|json)$/.test(path), path);
  }
  run('tar', ['-xzf', file, '-C', dir]);
  const unpacked = join(dir, 'package');
  const read = path => readFileSync(join(unpacked, path), 'utf8');
  const json = path => JSON.parse(read(path));
  const pkg = json('package.json');
  assert.equal(pkg.name, '@neural-ui/react');
  assert.equal(pkg.version, archive.version);
  assert.equal(pkg.types, pkg.exports['.'].types);
  assert.equal(pkg.style, pkg.exports['./styles.css']);
  const beta = pkg.version.includes('-beta.');
  assert.ok(!pkg.private);
  assert.equal(pkg.publishConfig.tag, beta ? 'beta' : 'latest');
  assert.equal(pkg.publishConfig.access, 'public');
  assert.ok(read('CHANGELOG.md').includes('## ' + pkg.version + ' '));
  const command = 'npm install @neural-ui/react' + (beta ? '@beta' : '');
  assert.ok(read('README.md').split('\n').includes(command));
  assert.equal(pkg.license, 'MIT');
  assert.match(read('LICENSE'), /MIT License/);
  assert.ok(pkg.author && pkg.repository?.url && pkg.description);
  assert.equal(pkg.peerDependencies.react, pkg.peerDependencies['react-dom']);
  for (const key of ['react', 'react-dom']) {
    assert.ok(pkg.peerDependencies[key] && !pkg.dependencies[key], key);
  }
  const targets = Object.values(pkg.exports).flatMap(entry =>
    typeof entry === 'string' ? [entry] : Object.values(entry),
  );
  for (const target of targets) {
    assert.ok(target.startsWith('./dist/') && files.has(target.slice(2)), target);
    assert.ok(read(target).trim(), target);
  }
  const catalog = json('dist/catalog.json');
  const api = json('dist/coverage.json');
  const tokens = json('dist/token-manifest.json');
  assert.equal(catalog.version, pkg.version);
  assert.equal(catalog.name, pkg.name);
  assert.equal(new Set(catalog.components.map(c => c.slug)).size, 117);
  assert.equal(catalog.components.length, api.length);
  assert.equal(new Set(tokens.tokens.map(t => t.token)).size, tokens.publicTokenCount);
  const readme = read('README.md');
  for (const path of ['README.md', 'dist/catalog.json', 'dist/coverage.json']) {
    assert.doesNotMatch(read(path), /@neural-ui\/core|reactStatus|angularCommit|\/Users\/|\/home\//i, path);
  }
  const anchors = new Set(Array.from(readme.matchAll(/^#+ (.+)$/gm),
    ([, heading]) => '#' + heading.toLowerCase().replace(/[^\p{L}\d -]/gu, '').replaceAll(' ', '-')));
  for (const [, href] of readme.matchAll(/\]\(([^)]+)\)/g)) {
    if (!/^https?:/.test(href)) assert.ok(anchors.has(href) || files.has(href), href);
  }
  const load = path => import(pathToFileURL(join(unpacked, path)).href);
  const barrel = await load(pkg.exports['.'].import);
  for (const { slug, entrypoint, name, category } of catalog.components) {
    assert.equal(entrypoint, pkg.name + '/' + slug);
    assert.ok(catalog.categories.some(c => c.id === category), category);
    assert.ok(readme.includes('`' + name + '`'), name);
    const entry = pkg.exports['./' + slug];
    assert.ok(entry?.types && entry.import, slug);
    const symbol = (await load(entry.import))[name];
    assert.ok(symbol && symbol === barrel[name], entrypoint);
  }

  // Inside the unpacked package TypeScript resolves self-references via its own exports.
  const examples = Array.from(readme.matchAll(/```tsx\n([\s\S]*?)\n```/g));
  assert.ok(examples.length, 'Expected TSX examples');
  const paths = examples.map(([, code], i) => {
    const path = join(unpacked, 'example-' + (i + 1) + '.tsx');
    writeFileSync(path, code);
    for (const [, specifier] of code.matchAll(/['"]@neural-ui\/react\/([^'"]+)['"]/g)) {
      assert.ok(pkg.exports['./' + specifier], specifier);
    }
    return path;
  });
  const result = run(process.execPath, [
    join(root, 'node_modules/typescript/bin/tsc'), '--strict', '--noEmit',
    '--jsx', 'react-jsx', '--target', 'ES2022',
    '--module', 'NodeNext', '--moduleResolution', 'NodeNext', ...paths,
  ]);
  if (result) console.log(result);
  console.log(pkg.name, pkg.version, { private: pkg.private, files: files.size,
    targets: targets.length, entries: api.length, examples: paths.length,
    tokens: tokens.publicTokenCount, bytes: archive.size });
  console.log('SHA256', createHash('sha256').update(readFileSync(file)).digest('hex'));
} catch (error) {
  if (error.stdout) console.error(error.stdout);
  throw error;
} finally {
  rmSync(dir, { recursive: true, force: true });
}
