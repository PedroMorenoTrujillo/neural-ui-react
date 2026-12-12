import { compile } from 'sass';
import { readdirSync, writeFileSync } from 'node:fs';
for (const file of readdirSync('styles').filter((x) =>
  /^[a-z].*\.scss$/.test(x),
)) {
  const out =
    { 'index.scss': 'styles', 'theme.scss': 'tokens' }[file] ??
    file.slice(0, -5);
  // Native inputs own their state, including form.reset() and browser autofill.
  let css = compile('styles/' + file).css;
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
    css = css.replaceAll(target, scope);
  writeFileSync('dist/' + out + '.css', css);
}
