import { readFileSync } from 'node:fs';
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

// Retain source references and migration history in the repository only.
export const catalog = {
  categories: c.categories,
  components: c.components.map((entry) => ({
    ...entry,
    reactStatus: state[entry.slug] ?? 'not-started',
  })),
};
