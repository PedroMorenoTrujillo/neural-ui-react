import { compile } from 'sass';
import { readdirSync, writeFileSync } from 'node:fs';
for (const file of readdirSync('styles').filter((x) =>
  /^[a-z].*\.scss$/.test(x),
)) {
  const out =
    { 'index.scss': 'styles', 'theme.scss': 'tokens' }[file] ??
    file.slice(0, -5);
  let css = compile('styles/' + file).css;
  // A light panel inside a dark page must restore the base token values.
  if (out === 'styles' || out === 'tokens') {
    css = css.replace(/^:root \{/m, ':root, [data-theme="light"]:where(:not([data-neu-theme="high-contrast"] *)) {');
  }
  // React renders the host and the component root as one native element.
  // Lower specificity lets the BEM root choose its own display mode.
  css = css
    .replaceAll(
      '.neu-tabs__panels > neu-tab-panel > .neu-tab-panel',
      '.neu-tabs__panels > .neu-tab-panel',
    )
    .replaceAll(
      '.neu-input-group--attached > neu-input',
      '.neu-input-group--attached > .neu-input-host',
    )
    .replace(
      /^neu-(tabs|tab-panel|code-block|kanban|nav|stepper|timeline-grid|timeline)(?=,| \{)/gm,
      ':where(.neu-$1:not([hidden]))',
    )
    .replace(
      /^neu-([a-z-]+)\[hidden\]/gm,
      (_, name) => ':is(.neu-' + name + ', .neu-' + name + '-host)[hidden]',
    );
  // Native inputs own their state, including form.reset() and browser autofill.
  for (const x of ['input', 'textarea']) {
    const wrapper = '.neu-' + x + '__wrapper';
    css = css
      .replaceAll(wrapper + '--focused', wrapper + ':focus-within')
      .replaceAll(
        wrapper + '--has-value',
        wrapper + ':has(.neu-' + x + '__field:not(:placeholder-shown))',
      );
  }
  for (const wrapper of ['.neu-number-input__control', '.neu-password__wrap']) {
    css = css
      .replaceAll(wrapper + '--focused', wrapper + ':focus-within')
      .replaceAll(
        wrapper + '--has-value',
        wrapper + ':has(input:not(:placeholder-shown))',
      );
  }
  for (const [target, scope] of [
    [
      '.neu-checkbox__box--checked',
      '.neu-checkbox:has(input:checked) .neu-checkbox__box',
    ],
    [
      '.neu-checkbox__check-mark--visible',
      '.neu-checkbox:has(input:checked) .neu-checkbox__check-mark',
    ],
    [
      '.neu-radio__circle--checked',
      '.neu-radio:has(input:checked) .neu-radio__circle',
    ],
    ['.neu-radio--checked', '.neu-radio:has(input:checked)'],
  ])
    css = css.replaceAll(target, ':is(' + target + ', ' + scope + ')');
  writeFileSync('dist/' + out + '.css', css);
}
