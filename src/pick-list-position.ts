// The destination may be filtered. Resolve the visible row against the full
// list so a drop below the last match stays ahead of any hidden rows after it.
export function pickListDropIndex(
  items: readonly string[],
  shown: readonly string[],
  rows: ArrayLike<{ getBoundingClientRect(): { bottom: number } }>,
  clientY: number,
): number {
  if (!shown.length) return items.length;
  for (let i = 0; i < shown.length; i++) {
    if (clientY < rows[i]!.getBoundingClientRect().bottom) {
      return items.indexOf(shown[i]!);
    }
  }
  return items.indexOf(shown[shown.length - 1]!) + 1;
}
