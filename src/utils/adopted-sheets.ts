/**
 * Ranked stylesheets shared by all shadow roots. The ranks fix the cascade
 * order between modules: adopted sheets always apply *after* the root's own
 * `<style>`/`<link>` elements, so ranking is the only way to order two of them.
 */

const ranks = new WeakMap<CSSStyleSheet, number>();
let supported: boolean | null = null;

/** Check once whether this context supports adopted sheets */
export function canAdoptSheets(): boolean {
  if (supported !== null) return supported;
  try {
    const sheet = new CSSStyleSheet();
    sheet.replaceSync("");
    const root = document.createElement("div").attachShadow({ mode: "open" });
    root.adoptedStyleSheets = [sheet];
    supported = root.adoptedStyleSheets.length === 1;
  } catch {
    supported = false;
  }
  return supported;
}

/** Create a ranked sheet, or return null if unsupported */
export function makeSheet(css: string, rank: number): CSSStyleSheet | null {
  if (!canAdoptSheets()) return null;
  try {
    const sheet = new CSSStyleSheet();
    sheet.replaceSync(css);
    ranks.set(sheet, rank);
    return sheet;
  } catch {
    return null;
  }
}

/**
 * Add a sheet once, keeping this module's sheets rank-ordered. Sheets that were
 * not built by `makeSheet` carry no rank and therefore land last.
 */
export function adoptInOrder(root: ShadowRoot, sheet: CSSStyleSheet): void {
  const current = [...root.adoptedStyleSheets];
  if (current.includes(sheet)) return;
  const rank = ranks.get(sheet) ?? Infinity;
  let at = current.findIndex((s) => (ranks.get(s) ?? Infinity) > rank);
  if (at < 0) at = current.length;
  current.splice(at, 0, sheet);
  root.adoptedStyleSheets = current;
}

/**
 * Move the sheet's unlayered rules out of it, returning them as CSS text so a
 * caller can keep them in a `<style>` element placed first in the root.
 *
 * Layer membership does not depend on source order, so only the rules that are
 * *not* in a layer have to stay in front of the feature styles that override
 * them. `@property`, `@keyframes` and `@font-face` are left in the sheet: they
 * register globally rather than participate in the cascade.
 *
 * Every other top-level at-rule — `@media`, `@supports`, `@container`, `@scope`
 * — is moved whole, i.e. treated as unlayered. That matches today's compiled
 * `style.css`, where only lightningcss `color-mix()` fallbacks are wrapped that
 * way, but a `@layer` block nested inside such a wrapper would silently leave
 * its layer and outrank everything else.
 */
export function splitLayered(sheet: CSSStyleSheet): string {
  const unlayered: string[] = [];
  for (let i = sheet.cssRules.length - 1; i >= 0; i--) {
    const text = sheet.cssRules[i].cssText;
    if (/^@(layer|property|keyframes|font-face|-webkit-keyframes)\b/.test(text))
      continue;
    unlayered.push(text);
    sheet.deleteRule(i);
  }
  return unlayered.reverse().join("\n");
}
