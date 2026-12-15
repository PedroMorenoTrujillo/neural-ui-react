import { presetTokens } from './preset-tokens.js';

export type NeuTokenName = (typeof presetTokens)[number];
export type NeuPresetTokens = Readonly<
  Partial<Record<NeuTokenName, string | number>>
>;
export interface NeuPreset {
  readonly light?: NeuPresetTokens;
  readonly dark?: NeuPresetTokens;
}
export interface NeuPresetDefinition extends NeuPreset {
  readonly name: string;
}

const names = new Set<string>(presetTokens);

function validateName(name: string) {
  if (typeof name !== 'string' || !/^[a-zA-Z][a-zA-Z0-9_-]*$/.test(name)) {
    throw new TypeError(
      'Preset names must begin with a letter and contain only letters, digits, underscores or hyphens.',
    );
  }
}

function declarations(tokens: NeuPresetTokens = {}) {
  return Object.keys(tokens)
    .sort()
    .map((key) => {
      const value = tokens[key as NeuTokenName];
      if (
        !names.has(key) ||
        !(typeof value === 'string' || Number.isFinite(value)) ||
        !String(value).trim() ||
        /[;{}<>\\]|\/\*|!\s*important/i.test(String(value))
      ) {
        throw new TypeError('Invalid preset declaration: ' + key);
      }
      return key + ': ' + value + ';';
    })
    .join('\n');
}

/** Check public tokens at definition time, including presets supplied by JavaScript. */
export function defineNeuPreset<const Name extends string>(
  preset: NeuPreset & { readonly name: Name },
) {
  validateName(preset.name);
  declarations(preset.light);
  declarations(preset.dark);
  return preset;
}

/** Generate deterministic CSS for a document or an explicitly themed subtree. */
export function neuPresetCss(name: string, preset: NeuPreset): string {
  validateName(name);
  const scope =
    '[data-neu-preset="' +
    name +
    '"]:not([data-neu-theme="high-contrast"], [data-neu-theme="high-contrast"] *)';
  const rule = (mode: string, tokens?: NeuPresetTokens) => {
    const values = declarations(tokens);
    return values ? scope + mode + ' {\n' + values + '\n}' : '';
  };
  const rules = [
    rule(':not([data-theme="dark"])', preset.light),
    rule('[data-theme="dark"]', preset.dark),
  ].filter(Boolean);
  return rules.length
    ? '@media not (forced-colors: active) {\n' + rules.join('\n') + '\n}'
    : '';
}

/** Render once per named preset. Works in SSR, Server Components and client apps. */
export function NeuPresetStyle({
  preset,
  nonce,
}: {
  preset: NeuPresetDefinition;
  nonce?: string;
}) {
  return (
    <style nonce={nonce} data-neu-preset-style={preset.name}>
      {neuPresetCss(preset.name, preset)}
    </style>
  );
}
