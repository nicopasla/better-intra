import { adoptInOrder, makeSheet, splitLayered } from "./adopted-sheets.ts";
import { ensureThemeStyle } from "./theme-styles.ts";

/**
 * The compiled Tailwind + daisyUI sheet. It is emitted once as `style.css`
 * (the popup links the same file) and fetched here instead of being inlined in
 * the content bundle, which used to ship a second ~140 KB copy.
 */
const SHARED_STYLE_PATH = "style.css";

export const SHARED_SHEET_RANK = 0;

interface SharedStyles {
  sheet: CSSStyleSheet | null;
  inlineCss: string;
}

let shared: SharedStyles | null = null;
let sharedLoad: Promise<SharedStyles | null> | null = null;

function buildShared(css: string): SharedStyles {
  // `replaceSync()` ignores `@import`, so the Google Fonts import at the top of
  // `style.css` does not apply inside shadow roots. Web fonts are installed on
  // the document by `font-manager.ts`, which is what shadow content uses.
  const sheet = makeSheet(css, SHARED_SHEET_RANK);
  if (!sheet) return { sheet: null, inlineCss: css };
  return { sheet, inlineCss: splitLayered(sheet) };
}

function loadShared(): Promise<SharedStyles | null> {
  sharedLoad ??= (async () => {
    try {
      const res = await fetch(chrome.runtime.getURL(SHARED_STYLE_PATH));
      if (!res.ok) return null;
      shared = buildShared(await res.text());
      return shared;
    } catch {
      return null;
    }
  })();
  return sharedLoad;
}

/** Warm the shared sheet before the first shadow root is created. */
export function primeSharedStyles(): void {
  void loadShared();
}

function injectShared(root: ShadowRoot, styles: SharedStyles): void {
  if (styles.sheet) adoptInOrder(root, styles.sheet);
  if (!styles.inlineCss || root.querySelector("style[data-ft-shared]")) return;
  // First in the root, where the whole sheet used to be: feature styles that
  // follow keep overriding these rules as before. The layered part rides along
  // in the adopted sheet, which the browser applies after every `<style>` in
  // the root — harmless, because unlayered rules beat layered ones anyway.
  const style = document.createElement("style");
  style.setAttribute("data-ft-shared", "1");
  style.textContent = styles.inlineCss;
  root.prepend(style);
}

function ensureSharedStyle(root: ShadowRoot): Promise<void> {
  ensureThemeStyle(root);
  if (shared) {
    injectShared(root, shared);
    return Promise.resolve();
  }
  return loadShared().then((styles) => {
    if (styles) injectShared(root, styles);
  });
}

export function adoptSharedStyles(root: ShadowRoot): Promise<void> {
  return ensureSharedStyle(root);
}

export function adoptShadowCss(root: ShadowRoot, cssText: string): Promise<void> {
  const ready = ensureSharedStyle(root);
  if (cssText.trim()) {
    const style = document.createElement("style");
    style.textContent = cssText;
    root.appendChild(style);
  }
  return ready;
}

export function adoptShadowStyles(root: ShadowRoot): Promise<void> {
  return ensureSharedStyle(root);
}
