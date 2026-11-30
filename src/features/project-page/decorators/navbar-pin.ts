/**
 * The top navbar is pinned by CSS; this keeps the page offset in sync with its
 * real height (it changes with the zoom level and the viewport width).
 */

const HEIGHT_VAR = "--ft-navbar-height";

export function initNavbarPin(): void {
  const navbar = document.querySelector<HTMLElement>(".main-navbar");
  if (!navbar) return;

  const apply = (): void => {
    const height = Math.round(navbar.getBoundingClientRect().height);
    if (!height) return;
    document.documentElement.style.setProperty(HEIGHT_VAR, `${height}px`);
  };

  apply();
  if (navbar.dataset.ftPinned) return;
  navbar.dataset.ftPinned = "1";

  // The bar grows/shrinks when Intra swaps its contents (cloud buttons…).
  new ResizeObserver(apply).observe(navbar);
}
