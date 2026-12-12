import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
const read = (p) =>
  JSON.parse(readFileSync(new URL(p, import.meta.url), 'utf8'));
const c = read('../docs/angular-v2-catalog.json');
const a = read('../docs/angular-v2-contract.json');
const state = read('../docs/port-status.json');
const known = new Set(a.entrypoints.map((e) => e.entrypoint));
const slugs = new Set();
for (const e of c.components) {
  if (slugs.has(e.slug)) throw new Error('Duplicate slug: ' + e.slug);
  slugs.add(e.slug);
  const local = e.entrypoint
    .replace('@neural-ui/core/', './')
    .replace('@neural-ui/core', '.');
  if (!known.has(local))
    throw new Error('Missing public Angular contract for ' + e.slug);
}
for (const k of Object.keys(state))
  if (!slugs.has(k)) throw new Error('Unknown component: ' + k);
mkdirSync(new URL('../dist', import.meta.url), { recursive: true });
writeFileSync(
  new URL('../dist/catalog.json', import.meta.url),
  JSON.stringify(
    {
      angularVersion: '2.5.0',
      angularCommit: c.coreCommit,
      categories: c.categories,
      components: c.components.map(({ status, ...e }) => ({
        ...e,
        reactStatus: state[e.slug] ?? 'not-started',
      })),
    },
    null,
    2,
  ) + '\n',
);
