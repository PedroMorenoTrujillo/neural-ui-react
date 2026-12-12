import ts from 'typescript';
import { readFileSync, writeFileSync } from 'node:fs';
const json = (f) => JSON.parse(readFileSync(f));
const catalog = json('dist/catalog.json'),
  contract = json('docs/angular-v2-contract.json');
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
    const api = props
      .getProperties()
      .filter((p) =>
        p.declarations?.some(
          (d) => !d.getSourceFile().fileName.includes('node_modules'),
        ),
      )
      .map((p) => ({
        name: p.name,
        required: !(p.flags & ts.SymbolFlags.Optional),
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
writeFileSync('dist/coverage.json', JSON.stringify(matrix) + '\n');
