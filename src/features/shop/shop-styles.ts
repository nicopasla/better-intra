/**
 * shop.intra.42.fr: Intra renders the shop as a Bootstrap float grid of
 * `.shop-item` cards whose description only exists as a hover overlay. Give
 * them the card language of the rest of the extension and turn the buy dialog
 * into a proper modal.
 */

import { IS_SHOP } from "../../hosts.ts";

const STYLE_ID = "ft-shop-styles";

const CSS = `
/* The shop page's own body rules were cancelling the navbar offset. */
body {
  padding-top: var(--ft-navbar-height, 56px) !important;
}

/* Grid instead of Bootstrap floats: equal cards, consistent gaps. */
.full-width.shop-list {
  display: grid;
  /* ~21rem per card: three across on a laptop, more when there is room. */
  grid-template-columns: repeat(auto-fill, minmax(21rem, 1fr));
  gap: 16px;
  width: 100%;
  margin: 0;
  /* Breathing room below the bar and before the first card. */
  padding: 16px 20px 0 !important;
}
.shop-list > [class*="col-"] {
  float: none !important;
  width: auto !important;
  max-width: none !important;
  margin: 0 !important;
  padding: 0 !important;
}
.main-top-menu:empty {
  display: none !important;
}

/* Card. */
.shop-item {
  position: relative;
  display: flex;
  flex-direction: column;
  height: 100%;
  overflow: hidden;
  border: 1px solid color-mix(in srgb, CanvasText 14%, transparent);
  border-radius: 14px;
  background: color-mix(in srgb, Canvas 96%, CanvasText 4%);
  transition:
    transform 120ms ease,
    border-color 120ms ease;
}
.shop-item:hover {
  transform: translateY(-2px);
  border-color: color-mix(in srgb, CanvasText 22%, transparent);
}
.shop-item--image {
  position: relative;
  /* Absorbs the extra height of a tall grid row so the title stays glued to
     the picture instead of being pushed down by an auto margin. */
  flex: 1 1 auto;
  min-height: 9rem;
  aspect-ratio: 4 / 3;
  margin: 0 !important;
  background-color: color-mix(in srgb, CanvasText 5%, transparent);
  background-position: center !important;
  background-repeat: no-repeat !important;
  background-size: cover !important;
}
.shop-item .shop-item--body {
  display: flex;
  flex-direction: column;
  gap: 8px;
  margin: 10px !important;
  padding: 0 !important;
  border: 0;
  background: none;
}
/* Title: its own card, always the same height so rows line up. */
.shop-item--body .name {
  display: flex;
  align-items: center;
  /* Always two lines tall, text vertically centred. */
  height: 3.4rem;
  margin: 0 !important;
  padding: 8px 10px !important;
  border: 1px solid color-mix(in srgb, CanvasText 12%, transparent);
  border-radius: 10px;
  background: color-mix(in srgb, CanvasText 4%, transparent);
  color: CanvasText;
  font-size: 0.9rem;
  font-weight: 600;
  line-height: 1.3;
  overflow: hidden;
}
/* Actions: badge left, buy button right, in their own card. */
.shop-item--body .ft-shop-actions {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  padding: 0;
  border: 0;
  background: none;
}
.shop-item--body .pull-right {
  float: none !important;
  margin: 0 0 0 auto !important;
}
/* No stock badge: the buy button takes the whole actions row. */
.shop-item--body
  .ft-shop-actions:not(:has(.ft-stock-badge))
  > .pull-right {
  flex: 1 1 100%;
  margin: 0 !important;
}
.shop-item--body
  .ft-shop-actions:not(:has(.ft-stock-badge))
  .btn {
  width: 100%;
  justify-content: center;
}
/* "BUY n ₳": accent chip instead of a Bootstrap xs button. */
.shop-item--body .btn {
  display: inline-flex;
  align-items: center;
  gap: 4px;
  min-height: 2.15rem;
  padding: 7px 14px !important;
  border: 1px solid
    color-mix(in srgb, var(--theme-color, #00babc) 45%, transparent) !important;
  border-radius: 9px !important;
  background: color-mix(
    in srgb,
    var(--theme-color, #00babc) 12%,
    transparent
  ) !important;
  color: var(--theme-color, #00babc) !important;
  font-size: 0.8rem !important;
  font-weight: 700;
  line-height: 1.4 !important;
  white-space: nowrap;
}
.shop-item--body .btn:hover,
.shop-item--body .btn:focus {
  background: color-mix(
    in srgb,
    var(--theme-color, #00babc) 24%,
    transparent
  ) !important;
  color: var(--theme-color, #00babc) !important;
}

/* Description: hover/focus overlay over the whole card. */
.shop-item--overlay {
  position: absolute;
  inset: 0;
  z-index: 2;
  padding: 12px 16px;
  background: color-mix(in srgb, Canvas 92%, transparent);
  backdrop-filter: blur(2px);
  opacity: 0;
  pointer-events: none;
  transition: opacity 120ms ease;
}
.shop-item:hover .shop-item--overlay,
.shop-item:focus-within .shop-item--overlay {
  opacity: 1;
}
.shop-item--description {
  display: flex;
  flex-direction: column;
  gap: 8px;
  height: 100%;
  min-height: 0;
}
.shop-item--top-description {
  flex: 1 1 auto;
  min-height: 0;
  color: CanvasText;
  font-size: 0.82rem;
  line-height: 1.55;
  white-space: pre-line;
  display: -webkit-box;
  -webkit-box-orient: vertical;
  -webkit-line-clamp: 8;
  overflow: hidden;
}
.shop-item--bottom-description {
  flex: none;
  margin-top: auto;
  color: CanvasText;
  font-size: 0.75rem;
  font-weight: 600;
  line-height: 1.5;
  opacity: 0.7;
}
.shop-item--bottom-description span {
  display: inline-block;
  margin-top: 4px;
  padding: 1px 8px;
  border: 1px solid color-mix(in srgb, #e0a800 45%, transparent);
  border-radius: 8px;
  background: color-mix(in srgb, #e0a800 14%, transparent);
  color: #b98600;
  font-size: 0.7rem;
  font-weight: 700;
}

/* "n items left": small chip pinned to the picture's bottom-right corner. */
.shop-item--image .ft-stock-badge {
  position: absolute;
  right: 8px;
  bottom: 8px;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  padding: 2px 7px;
  border: 1px solid rgba(240, 196, 25, 0.4);
  border-radius: 7px;
  background: rgba(0, 0, 0, 0.55);
  backdrop-filter: blur(2px);
  color: #f0c419;
  font-size: 0.64rem;
  font-weight: 700;
  line-height: 1.4;
  white-space: nowrap;
}

/* Unavailable products stay visible but read as inactive. */
.shop-list > [data-available="false"] .shop-item {
  opacity: 0.55;
}
.shop-list > [data-available="false"] .shop-item--image {
  filter: grayscale(1);
}
.shop-list > [data-available="false"] .btn {
  opacity: 0.6;
  pointer-events: none;
}

/* Buy dialog: one card, header strip, quiet body, accent footer button. */
.modal.modal-v2 .modal-dialog {
  overflow: hidden;
  border: 1px solid color-mix(in srgb, CanvasText 14%, transparent);
  border-radius: 16px;
  background: Canvas;
  box-shadow: 0 24px 60px rgba(0, 0, 0, 0.35);
}
.modal.modal-v2 .modal-header {
  margin: 0;
  padding: 16px 20px;
  border: 0;
  border-bottom: 1px solid color-mix(in srgb, CanvasText 12%, transparent);
  background: color-mix(in srgb, CanvasText 4%, Canvas);
}
.modal.modal-v2 .modal-header h3 {
  margin: 0;
  color: CanvasText;
  font-size: 1.05rem;
  font-weight: 700;
  line-height: 1.3;
}
.modal.modal-v2 .modal-content {
  margin: 0;
  padding: 16px 20px;
  border: 0;
  border-radius: 0;
  background: transparent;
  box-shadow: none;
  color: CanvasText;
  font-size: 0.92rem;
  line-height: 1.6;
}
.modal.modal-v2 .modal-content .help-block {
  margin: 0 0 10px;
  color: CanvasText;
  font-size: 0.82rem;
  line-height: 1.55;
  text-align: center;
  opacity: 0.7;
}
.modal.modal-v2 .modal-content p {
  margin: 0 0 10px;
}
.modal.modal-v2 .modal-content b {
  font-weight: 700;
}
.modal.modal-v2 .modal-content table:empty {
  display: none;
}
.modal.modal-v2 .modal-footer {
  display: flex;
  justify-content: flex-end;
  gap: 8px;
  margin: 0;
  padding: 12px 20px 16px;
  border-top: 1px solid color-mix(in srgb, CanvasText 12%, transparent);
}
.modal.modal-v2 .modal-footer .btn {
  padding: 7px 18px !important;
  border: 0 !important;
  border-radius: 10px !important;
  background: var(--theme-color, #00babc) !important;
  color: #fff !important;
  font-size: 0.85rem;
  font-weight: 700;
}
.modal.modal-v2 .modal-footer .btn:hover,
.modal.modal-v2 .modal-footer .btn:focus {
  filter: brightness(1.08);
}

/* Sidebar: wallet chip, category list, manage section. */
/* In-flow sidebar: it starts at y=0 despite the body padding, so offset it. */
.app-sidebar-left.shop-sidebar.ft-shop-sidebar-offset {
  top: var(--ft-navbar-height, 56px) !important;
}

/* The pinned top bar overlaps the sidebar: push it below when it is fixed. */
.app-sidebar-left.shop-sidebar.ft-shop-sidebar-pinned {
  top: var(--ft-navbar-height, 56px) !important;
  max-height: calc(100vh - var(--ft-navbar-height, 56px) - 12px);
  overflow-y: auto;
}
.app-sidebar-left.shop-sidebar {
  padding: 16px 12px 12px;
  border: 1px solid color-mix(in srgb, CanvasText 14%, transparent);
  /* Flush against the pinned bar: square the top edge. */
  border-top: 0;
  border-radius: 0 0 14px 14px;
  background: color-mix(in srgb, Canvas 96%, CanvasText 4%);
}
.shop-wallet {
  display: flex;
  align-items: center;
  gap: 10px;
  margin: 0 0 14px;
  padding: 10px 12px;
  border: 1px solid
    color-mix(in srgb, var(--theme-color, #00babc) 40%, transparent);
  border-radius: 12px;
  background: color-mix(
    in srgb,
    var(--theme-color, #00babc) 12%,
    transparent
  );
}
.shop-wallet .icon-piggy-bank {
  flex: none;
  color: var(--theme-color, #00babc);
  font-size: 1.1rem;
}
.shop-wallet .wallet {
  display: flex;
  flex-direction: column;
  gap: 2px;
  min-width: 0;
  color: CanvasText;
  line-height: 1.2;
}
.shop-wallet .ft-wallet-label {
  font-size: 0.66rem;
  font-weight: 700;
  letter-spacing: 0.08em;
  text-transform: uppercase;
  opacity: 0.6;
}
.shop-wallet .ft-wallet-amount {
  font-size: 1rem;
  font-weight: 800;
  font-variant-numeric: tabular-nums;
  white-space: nowrap;
}

.app-sidebar-left.shop-sidebar .shop-nav-title {
  margin: 14px 0 8px;
  color: CanvasText;
  font-size: 0.66rem;
  font-weight: 700;
  letter-spacing: 0.08em;
  text-transform: uppercase;
  opacity: 0.55;
}
.shop-sidebar-item {
  margin: 0 0 2px;
  padding: 0;
  list-style: none;
}
.shop-sidebar-item > a {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 7px 10px;
  border-radius: 9px;
  color: inherit;
  font-size: 0.85rem;
  font-weight: 500;
  line-height: 1.4;
  text-decoration: none;
  transition: background 120ms ease;
}
.shop-sidebar-item > a:hover {
  background: color-mix(in srgb, currentColor 8%, transparent);
}
.shop-sidebar-item.active > a {
  background: color-mix(
    in srgb,
    var(--theme-color, #00babc) 14%,
    transparent
  );
  color: var(--theme-color, #00babc);
  font-weight: 600;
}
/* "Orders" lives in a wrapper that reuses .shop-nav-title. */
.shop-manage {
  margin-top: 14px;
  padding-top: 10px;
  border-top: 1px solid color-mix(in srgb, CanvasText 10%, transparent);
}
.shop-manage .shop-nav-title {
  margin: 0 !important;
  opacity: 1 !important;
  font-size: inherit !important;
  font-weight: inherit !important;
  letter-spacing: normal !important;
  text-transform: none !important;
}

@media (max-width: 860px) {
  .full-width.shop-list {
    grid-template-columns: repeat(auto-fill, minmax(18rem, 1fr));
  }
}
@media (max-width: 640px) {
  .full-width.shop-list {
    grid-template-columns: minmax(0, 1fr);
    gap: 12px;
    padding: 12px 12px 0 !important;
  }
  .modal.modal-v2 .modal-header {
    padding: 14px 16px;
  }
  .modal.modal-v2 .modal-content {
    padding: 14px 16px;
  }
  .modal.modal-v2 .modal-footer {
    padding: 12px 16px 14px;
  }
}
`;

const isShopPage = (): boolean =>
  IS_SHOP || document.querySelector(".shop-list") !== null;

/** Wrap the card actions (stock + buy) and lift the stock label into them. */
function decorateCardActions(): void {
  for (const item of document.querySelectorAll<HTMLElement>(".shop-item")) {
    const body = item.querySelector<HTMLElement>(".shop-item--body");
    if (!body) continue;

    let actions = body.querySelector<HTMLElement>(".ft-shop-actions");
    if (!actions) {
      actions = document.createElement("div");
      actions.className = "ft-shop-actions";
      const pull = body.querySelector<HTMLElement>(".pull-right");
      if (pull) actions.appendChild(pull);
      body.appendChild(actions);
    }

    const badge = [
      ...item.querySelectorAll<HTMLElement>(
        ".shop-item--bottom-description span",
      ),
    ].find((el) => /items?\s+left/i.test(el.textContent ?? ""));
    if (badge) {
      const image = item.querySelector<HTMLElement>(".shop-item--image");
      badge.classList.add("ft-stock-badge");
      if (image) image.appendChild(badge);
      else actions.insertBefore(badge, actions.firstChild);
    }
  }
}

/** Offset the sidebar when Intra pins it under the (fixed) navbar. */
function pinSidebar(): void {
  const sidebar = document.querySelector<HTMLElement>(
    ".app-sidebar-left.shop-sidebar",
  );
  if (!sidebar) return;
  const position = getComputedStyle(sidebar).position;
  const pinned =
    position === "fixed" || position === "absolute" || position === "sticky";
  sidebar.classList.toggle("ft-shop-sidebar-pinned", pinned);
  sidebar.classList.toggle("ft-shop-sidebar-offset", !pinned);
}

/** Split "Wallet\n274 ₳" into a label and an amount for the chip. */
function decorateWallet(): void {
  for (const wallet of document.querySelectorAll<HTMLElement>(
    ".shop-wallet .wallet",
  )) {
    if (wallet.dataset.ftWallet === "1") continue;
    const text = (wallet.textContent ?? "").trim();
    if (!text) continue;
    const [label, ...rest] = text.split(/\n+/);
    const amount = rest.join(" ").trim();
    if (!amount) continue;
    wallet.textContent = "";
    const labelEl = document.createElement("span");
    labelEl.className = "ft-wallet-label";
    labelEl.textContent = label.trim();
    const amountEl = document.createElement("span");
    amountEl.className = "ft-wallet-amount";
    amountEl.textContent = amount;
    wallet.append(labelEl, amountEl);
    wallet.dataset.ftWallet = "1";
  }
}

/** Injects the shop restyle once per document. */
export function initShopStyles(): boolean {
  if (!isShopPage()) return false;
  if (!document.getElementById(STYLE_ID)) {
    const style = document.createElement("style");
    style.id = STYLE_ID;
    style.textContent = CSS;
    (document.head ?? document.documentElement).appendChild(style);
  }
  decorateWallet();
  decorateCardActions();
  pinSidebar();
  return true;
}
