// Number inputs can silently strip punctuation on paste. Preserve a lone
// decimal mark and only remove grouping when the amount is unambiguous.
export function numericPaste(text: string): string | null {
  const amount = text.trim().replace(/^\u2212/, '-');
  const sign = amount.startsWith('-') ? '-' : '';
  let digits = amount.replace(/^[+-]/, '').trim();
  digits = digits.replace(/^\p{Sc}|\p{Sc}$/u, '').trim();
  if (/^(?:\d+(?:[.,]\d*)?|[.,]\d+)(?:e[+-]?\d+)?$/i.test(digits))
    return sign + digits.replace(',', '.');

  const groups =
    /^\d{1,3}([., \u00a0\u202f])\d{3}(?:\1\d{3})*(?:([.,])\d+)?$/.exec(digits);
  if (!groups || groups[1] === groups[2]) return null;
  return sign + digits.replaceAll(groups[1]!, '').replace(',', '.');
}
