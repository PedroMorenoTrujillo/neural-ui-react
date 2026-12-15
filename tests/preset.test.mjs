import test from 'node:test';
import assert from 'node:assert/strict';
import { createElement, Fragment } from 'react';
import { renderToString } from 'react-dom/server';
import {
  defineNeuPreset,
  neuPresetCss,
  NeuPresetStyle,
} from '../dist/preset.js';

test('named presets support SSR, a CSP nonce, both modes and scoped high contrast', () => {
  const preset = defineNeuPreset({
    name: 'forest',
    light: { '--neu-primary': 'green', '--neu-button-border': 'green' },
    dark: { '--neu-primary': 'mintcream', '--neu-z-base': 2 },
  });
  const css = neuPresetCss(preset.name, preset);
  assert.match(css, /@media not \(forced-colors: active\)/);
  assert.match(css, /high-contrast/);
  assert.match(css, /\[data-theme="dark"\] \{\n--neu-primary: mintcream;/);
  const html = renderToString(
    createElement(
      Fragment,
      null,
      createElement(NeuPresetStyle, { preset, nonce: 'app-nonce' }),
      createElement('main', { 'data-neu-preset': preset.name }),
    ),
  );
  assert(html.includes('nonce="app-nonce"'));
  assert(html.includes('data-neu-preset-style="forest"'));
  assert(html.includes(css));
  assert.equal(neuPresetCss('empty', {}), '');
});
test('preset input is validated for both JavaScript and direct CSS generation', () => {
  for (const [token, value] of [
    ['--neu-not-real', 'red'],
    ['--neu-primary', 'red; color: pink'],
    ['--neu-primary', '</style>'],
    ['--neu-primary', 'green !important'],
    ['--neu-primary', NaN],
    ['--neu-primary', null],
  ]) {
    const light = { [token]: value };
    assert.throws(() => defineNeuPreset({ name: 'forest', light }), TypeError);
    assert.throws(() => neuPresetCss('forest', { light }), TypeError);
  }
  assert.throws(() => neuPresetCss('a"] {}', {}), TypeError);
});
