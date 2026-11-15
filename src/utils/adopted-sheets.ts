/** Ranked stylesheets shared by all shadow roots */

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

/** Add a sheet once, keeping this module's sheets rank-ordered */
export function adoptInOrder(root: ShadowRoot, sheet: CSSStyleSheet): void {
  const current = [...root.adoptedStyleSheets];
  if (current.includes(sheet)) return;
  const rank = ranks.get(sheet) ?? Infinity;
  let at = current.findIndex((s) => (ranks.get(s) ?? Infinity) > rank);
  if (at < 0) at = current.length;
  current.splice(at, 0, sheet);
  root.adoptedStyleSheets = current;
}

/** Extract unlayered rules so callers can keep them in a <style> element */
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
