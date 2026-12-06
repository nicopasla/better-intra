import { ensureThemeStyle } from "./theme-styles.ts";

/**
 * The compiled Tailwind + daisyUI sheet. It is emitted once as `style.css`
 * (the popup links the same file) and fetched here instead of being inlined in
 * the content bundle, which used to ship a second ~140 KB copy.
 */
const SHARED_STYLE_PATH = "style.css";

let sharedCss: string | null = null;
let sharedCssLoad: Promise<string | null> | null = null;

function loadSharedCss(): Promise<string | null> {
  sharedCssLoad ??= (async () => {
    try {
      const res = await fetch(chrome.runtime.getURL(SHARED_STYLE_PATH));
      if (!res.ok) return null;
      sharedCss = await res.text();
      return sharedCss;
    } catch {
      return null;
    }
  })();
  return sharedCssLoad;
}

/** Warm the shared sheet before the first shadow root is created. */
export function primeSharedStyles(): void {
  void loadSharedCss();
}

function injectSharedStyle(root: ShadowRoot, css: string): void {
  if (root.querySelector("style[data-ft-shared]")) return;
  const style = document.createElement("style");
  style.setAttribute("data-ft-shared", "1");
  style.textContent = css;
  root.prepend(style);
}

function ensureSharedStyle(root: ShadowRoot): void {
  if (sharedCss) {
    injectSharedStyle(root, sharedCss);
  } else {
    void loadSharedCss().then((css) => {
      if (css) injectSharedStyle(root, css);
    });
  }
  ensureThemeStyle(root);
}

export function adoptSharedStyles(root: ShadowRoot): void {
  ensureSharedStyle(root);
}

export function adoptShadowCss(root: ShadowRoot, cssText: string): void {
  ensureSharedStyle(root);
  if (cssText.trim()) {
    const style = document.createElement("style");
    style.textContent = cssText;
    root.appendChild(style);
  }
}

export function adoptShadowStyles(root: ShadowRoot): void {
  ensureSharedStyle(root);
}
