import ts from 'typescript';
import { catalog } from './build-catalog.mjs';
import { readFileSync, writeFileSync } from 'node:fs';
const json = (f) => JSON.parse(readFileSync(f));
const contract = json('docs/angular-v2-contract.json');
const program = ts.createProgram(['dist/index.d.ts'], {
  module: ts.ModuleKind.NodeNext,
  moduleResolution: ts.ModuleResolutionKind.NodeNext,
  strict: true,
  skipLibCheck: true,
});
const checker = program.getTypeChecker();
const composition = new Set([
  'compare-item',
  'compare-indicator',
  'compare-handle',
  'detail-item',
  'tab-panel',
]);
const utilities = new Set([
  'block-ui',
  'scroll-top',
  'tooltip',
  'watermark',
  'divider',
  'form-error-summary',
  'context-menu',
  'image-viewer',
  'popover',
]);
const aliases = { 'block-ui': 'BlockUI' };
const matrix = catalog.components.map(
  ({ slug, entrypoint, name, category, reactStatus }) => {
    const symbol =
      aliases[slug] ??
      slug
        .split('-')
        .map((x) => x[0].toUpperCase() + x.slice(1))
        .join('');
    const file = program.getSourceFile('dist/' + slug + '.d.ts');
    const exp = checker
      .getExportsOfModule(checker.getSymbolAtLocation(file))
      .find((x) => x.name === symbol);
    if (!exp) throw Error('Missing export ' + symbol);
    const signature = checker
      .getTypeOfSymbolAtLocation(exp, file)
      .getCallSignatures()[0];
    const param = signature.getParameters()[0],
      props = checker.getTypeOfSymbolAtLocation(param, file);
    // A union only exposes common keys through getProperties. Include the
    // case-specific inputs in the catalogue while preserving their optionality.
    const allProps = new Map(props.getProperties().map((p) => [p.name, p]));
    if (props.isUnion())
      for (const branch of props.types)
        for (const field of branch.getProperties())
          if (!allProps.has(field.name)) allProps.set(field.name, field);
    const api = Array.from(allProps.values())
      .filter((p) =>
        p.declarations?.some(
          (d) => !d.getSourceFile().fileName.includes('node_modules'),
        ),
      )
      .map((p) => ({
        name: p.name,
        required:
          !!props.getProperty(p.name) && !(p.flags & ts.SymbolFlags.Optional),
        type: checker
          .typeToString(
            checker.getTypeOfSymbolAtLocation(p, file),
            file,
            ts.TypeFormatFlags.NoTruncation,
          )
          .replace(/ \| undefined$/, '')
          .replace(/import\("[^"]+"\)\./g, ''),
      }));
    const angular = contract.bindings
      .filter((b) => b.declaration === name)
      .map((b) => b.publicName);
    return {
      slug,
      category,
      symbol,
      source: entrypoint,
      kind: composition.has(slug)
        ? 'composition'
        : utilities.has(slug)
          ? 'utility'
          : catalog.components.filter((x) => x.entrypoint === entrypoint)
                .length > 1
            ? 'family'
            : 'component',
      reactStatus,
      angular,
      api,
      variants: api
        .filter(
          (p) =>
            p.type.includes('"') ||
            [
              'size',
              'tone',
              'variant',
              'disabled',
              'loading',
              'multiple',
            ].includes(p.name),
        )
        .map((p) => p.name),
    };
  },
);
writeFileSync('docs/coverage.json', JSON.stringify(matrix, null, 2) + '\n');
const { name, version } = json('package.json');
const coverage = matrix.map(({ slug, category, symbol, kind, api, variants }) => ({
  slug, category, symbol, kind, api, variants, source: name + '/' + slug,
}));
const components = coverage.map(({ slug, category, symbol, source, kind }) => ({
  slug, category, kind, name: symbol, entrypoint: source,
}));
writeFileSync('dist/coverage.json', JSON.stringify(coverage) + '\n');
writeFileSync(
  'dist/catalog.json',
  JSON.stringify({ name, version, categories: catalog.categories, components }, null, 2) + '\n',
);
