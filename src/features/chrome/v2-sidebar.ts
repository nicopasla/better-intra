/**
 * Classic (v2) sidebar parity with the v3 rail: same lucide icons, same
 * dimmed link style, secondary apps hidden (they live in the Meta popup),
 * and the v3 sidebar tools / hub buttons styled in place.
 */
import { MOVED_LINKS } from "./moved-links.ts";
import USER_SVG from "../../assets/svg/user-lucide.svg?raw";
import PROJECTS_SVG from "../../assets/svg/graph-star.svg?raw";
import COMPASS_SVG from "../../assets/svg/compass.svg?raw";
import SHOPPING_CART_SVG from "../../assets/svg/shopping-cart.svg?raw";
import SEARCH_SVG from "../../assets/svg/search-lucide.svg?raw";
import BELL_SVG from "../../assets/svg/bell-lucide.svg?raw";

const STYLE_ID = "ft-v2-sidebar-style";

let _started = false;

function railIconRule(selector: string, svg: string): string {
  const shape = svg.replace(/stroke="currentColor"/g, 'stroke="#000"');
  const url = `url("data:image/svg+xml,${encodeURIComponent(shape)}")`;
  return selector
    .split(",")
    .map((part) => {
      const anchor = `html.ft-v2-sidebar .main-left-navbar ${part.trim()}`;
      return `${anchor} > span[class^="icon-"] { display: none !important; }
${anchor}::before {
  content: "";
  display: block;
  flex: none;
  width: 25px;
  height: 25px;
  background-color: currentColor;
  -webkit-mask-image: ${url};
  mask-image: ${url};
  -webkit-mask-position: center;
  mask-position: center;
  -webkit-mask-repeat: no-repeat;
  mask-repeat: no-repeat;
  -webkit-mask-size: contain;
  mask-size: contain;
}`;
    })
    .join("\n");
}

function buildCss(): string {
  const moved = MOVED_LINKS.map(
    (link) =>
      `html.ft-v2-sidebar .main-left-navbar li:has(> a[href^="https://${link.host}"]) { display: none !important; }`,
  ).join("\n");
  const icons = [
    railIconRule(
      'a[href="https://profile.intra.42.fr"], a[href="https://profile.intra.42.fr/"]',
      USER_SVG,
    ),
    railIconRule('a[href^="https://projects.intra.42.fr"]', PROJECTS_SVG),
    railIconRule('a[href^="https://meta.intra.42.fr"]', COMPASS_SVG),
    railIconRule('a[href^="https://shop.intra.42.fr"]', SHOPPING_CART_SVG),
  ].join("\n");
  const searchShape = SEARCH_SVG.replace(
    /stroke="currentColor"/g,
    'stroke="#000"',
  );
  const searchUrl = `url("data:image/svg+xml,${encodeURIComponent(searchShape)}")`;
  const bellShape = BELL_SVG.replace(/stroke="currentColor"/g, 'stroke="#000"');
  const bellUrl = `url("data:image/svg+xml,${encodeURIComponent(bellShape)}")`;
  return `
${moved}
${icons}

/* v2's sidebar stays dark in light mode too, so keep its dark palette
   variables defined even when the dark v2 sheet is not loaded. */
html.ft-v2-sidebar .main-left-navbar {
  --left-navbar-background-color: #292d39;
  --left-navbar-icon-color: #666e80;
  --left-navbar-icon-color-hover: #ffffff;
  --left-navbar-icon-color-active: #ffffff;
  --left-navbar-icon-color-admin: #845459;
  --left-navbar-icon-color-admin-hover: #d8636f;
  --left-navbar-icon-color-admin-active: #d8636f;
  background-color: #292d39 !important;
}

html.ft-v2-sidebar .main-left-navbar li > a,
html.ft-v2-sidebar .main-left-navbar div._ > a {
  position: relative;
  display: flex !important;
  align-items: center;
  justify-content: center;
  width: 100%;
  height: 65px !important;
  min-height: 0 !important;
  box-sizing: border-box;
  padding-top: 20px !important;
  padding-bottom: 20px !important;
  line-height: 1;
  opacity: 1;
  transition: opacity 0.2s, color 0.2s;
}
html.ft-v2-sidebar .main-left-navbar div._ > a {
  font-size: 25px;
  line-height: 1;
}

/* Every idle button (active page included) uses the muted dark-sidebar
   color; hover/focus brings it to white. */
html.ft-v2-sidebar .main-left-navbar li > a,
html.ft-v2-sidebar .main-left-navbar li > a.active,
html.ft-v2-sidebar .main-left-navbar div._ > a,
html.ft-v2-sidebar .main-left-navbar div._ > a.active {
  color: var(--left-navbar-icon-color, #666e80) !important;
}
html.ft-v2-sidebar .main-left-navbar li > a:hover,
html.ft-v2-sidebar .main-left-navbar li > a:focus-visible,
html.ft-v2-sidebar .main-left-navbar div._ > a:hover,
html.ft-v2-sidebar .main-left-navbar div._ > a:focus-visible {
  color: var(--left-navbar-icon-color-hover, #fff) !important;
  opacity: 1;
}

/* Injected hub buttons (students, clusters, settings, changelog). */
html.ft-v2-sidebar .main-left-navbar div._ > a > svg {
  width: 25px;
  height: 25px;
  display: block;
  stroke: currentColor !important;
}
html.ft-v2-sidebar .main-left-navbar div._ > a > svg path,
html.ft-v2-sidebar .main-left-navbar div._ > a > svg circle,
html.ft-v2-sidebar .main-left-navbar div._ > a > svg line {
  stroke: currentColor !important;
}

/* Tools strip appended by the shared sidebar module: same shared styles as
   v3; only pin it to the bottom and align icon colors with v2's sidebar. */
html.ft-v2-sidebar #ft-sidebar-tools {
  margin-top: auto;
}
html.ft-v2-sidebar #ft-sidebar-tools .ft-tool-btn {
  color: var(--left-navbar-icon-color, #666e80) !important;
  opacity: 1;
}
html.ft-v2-sidebar #ft-sidebar-tools .ft-tool-btn:hover,
html.ft-v2-sidebar #ft-sidebar-tools .ft-tool-btn:focus-visible {
  color: var(--left-navbar-icon-color-hover, #fff) !important;
  opacity: 1;
}
html.ft-v2-sidebar[data-ft-panel="friends"] #ft-sidebar-tools [data-tool="friends"] .ft-tool-btn,
html.ft-v2-sidebar[data-ft-panel="avatar"] #ft-sidebar-tools [data-tool="avatar"] .ft-tool-btn {
  color: var(--left-navbar-icon-color-hover, #fff) !important;
  background: color-mix(in srgb, currentColor 10%, transparent) !important;
  box-shadow: none !important;
  opacity: 1;
}

html.ft-v2-sidebar[data-ft-panel="meta"] .main-left-navbar a[href^="https://meta.intra.42.fr"]::before,
html.ft-v2-sidebar[data-ft-panel="projects"] .main-left-navbar a[href^="https://projects.intra.42.fr"]::before {
  background-color: var(--left-navbar-icon-color-active, #fff);
}

/* Keep the v2 top bar controls on the same row and same height. */
html.ft-v2-sidebar .main-navbar {
  align-items: center !important;
}
html.ft-v2-sidebar .main-navbar-left,
html.ft-v2-sidebar .main-navbar-user-nav {
  display: flex !important;
  align-items: center !important;
  height: 100% !important;
}
html.ft-v2-sidebar .main-navbar-user-nav .user-actions {
  display: flex !important;
  align-items: center !important;
  height: auto !important;
}
html.ft-v2-sidebar .main-navbar .main-navbar-search,
html.ft-v2-sidebar .main-navbar .ft-topbar-login,
html.ft-v2-sidebar .main-navbar .user-action.labelable {
  height: 2.4rem !important;
  min-height: 2.4rem !important;
  max-height: 2.4rem !important;
  box-sizing: border-box !important;
  margin-top: 0 !important;
  margin-bottom: 0 !important;
}

/* v2 top bar search pill, matching the v3 search bar. Higher specificity +
   !important so the old v2 theme/intra-chrome rules can't override it. */
html.ft-v2-sidebar .main-navbar .main-navbar-search {
  display: flex !important;
  align-items: center !important;
  gap: 8px !important;
  height: 2.4rem !important;
  min-height: 0 !important;
  padding: 0 12px !important;
  box-sizing: border-box !important;
  border-radius: 10px !important;
  background: color-mix(in srgb, CanvasText 8%, transparent) !important;
  background-image: none !important;
  border: 1px solid
    color-mix(in srgb, currentColor 14%, transparent) !important;
  box-shadow: none !important;
  color: inherit !important;
  transition: border-color 0.15s, box-shadow 0.15s, background-color 0.15s !important;
}
html.ft-v2-sidebar .main-navbar .main-navbar-search:focus-within {
  border-color: var(--theme-color, #00babc) !important;
  box-shadow: 0 0 0 3px
    color-mix(in srgb, var(--theme-color, #00babc) 16%, transparent) !important;
}
html.ft-v2-sidebar .main-navbar .main-navbar-search::before {
  content: "" !important;
  display: block !important;
  flex: none !important;
  width: 22px !important;
  height: 22px !important;
  font-size: 0 !important;
  line-height: 0 !important;
  background-color: color-mix(in srgb, currentColor 65%, transparent) !important;
  -webkit-mask-image: ${searchUrl};
  mask-image: ${searchUrl};
  -webkit-mask-position: center !important;
  mask-position: center !important;
  -webkit-mask-repeat: no-repeat !important;
  mask-repeat: no-repeat !important;
  -webkit-mask-size: contain !important;
  mask-size: contain !important;
}
html.ft-v2-sidebar .main-navbar .main-navbar-search:focus-within::before {
  background-color: var(--theme-color, #00babc) !important;
}
html.ft-v2-sidebar .main-navbar .main-navbar-search .twitter-typeahead {
  display: flex !important;
  align-items: center !important;
  flex: 1 1 auto !important;
  height: 100% !important;
  min-width: 0 !important;
}
html.ft-v2-sidebar .main-navbar .main-navbar-search input.search-input,
html.ft-v2-sidebar .main-navbar .main-navbar-search input.tt-input,
html.ft-v2-sidebar .main-navbar .main-navbar-search .tt-hint {
  height: 100% !important;
  min-height: 0 !important;
  line-height: 1 !important;
  padding: 0 !important;
  border: 0 !important;
  border-radius: 0 !important;
  outline: none !important;
  box-shadow: none !important;
  background: transparent !important;
  background-image: none !important;
  color: inherit !important;
  -webkit-text-fill-color: currentColor !important;
  caret-color: currentColor !important;
  font-size: 14px !important;
  font-family: inherit !important;
  box-sizing: border-box !important;
  width: 100% !important;
  max-width: none !important;
  margin: 0 !important;
  left: 0 !important;
}
html.ft-v2-sidebar .main-navbar .main-navbar-search input.search-input::placeholder,
html.ft-v2-sidebar .main-navbar .main-navbar-search .search-input::placeholder {
  color: color-mix(in srgb, currentColor 55%, transparent) !important;
  -webkit-text-fill-color: color-mix(
    in srgb,
    currentColor 55%,
    transparent
  ) !important;
  opacity: 1 !important;
}
html.ft-v2-sidebar .main-navbar .main-navbar-search .tt-hint {
  color: color-mix(in srgb, currentColor 55%, transparent) !important;
  -webkit-text-fill-color: color-mix(
    in srgb,
    currentColor 55%,
    transparent
  ) !important;
  opacity: 1 !important;
}
html.ft-v2-sidebar .main-navbar .main-navbar-search .tt-menu {
  top: calc(100% + 6px) !important;
  left: 0 !important;
  right: 0 !important;
  width: 100% !important;
  min-width: 100% !important;
  max-width: none !important;
  max-height: min(60vh, 420px) !important;
  margin-top: 0 !important;
  padding: 6px !important;
  box-sizing: border-box !important;
  border: 1px solid color-mix(in srgb, CanvasText 14%, transparent) !important;
  border-radius: 14px !important;
  background: Canvas !important;
  background-image: none !important;
  color: CanvasText !important;
  box-shadow: 0 18px 44px rgba(0, 0, 0, 0.35) !important;
  overflow-y: auto !important;
  overflow-x: hidden !important;
  overscroll-behavior: contain;
}
html.ft-v2-sidebar .main-navbar .main-navbar-search .tt-menu .tt-dataset {
  padding: 0 !important;
  margin: 0 !important;
  background: transparent !important;
  border: 0 !important;
}
html.ft-v2-sidebar
  .main-navbar
  .main-navbar-search
  .tt-menu
  .tt-dataset
  > h3.search-header-name,
html.ft-v2-sidebar
  .main-navbar
  .main-navbar-search
  .tt-menu
  .tt-dataset
  > .searches-title {
  margin: 0 !important;
  padding: 10px 10px 4px !important;
  font-size: 11px !important;
  font-weight: 700 !important;
  line-height: 1.2 !important;
  letter-spacing: 0.08em !important;
  text-transform: uppercase !important;
  color: color-mix(in srgb, CanvasText 55%, transparent) !important;
}
html.ft-v2-sidebar .main-navbar .main-navbar-search .tt-suggestion {
  display: flex !important;
  align-items: center !important;
  gap: 10px !important;
  padding: 8px 10px !important;
  margin-bottom: 2px !important;
  border-radius: 8px !important;
  color: CanvasText !important;
  font-size: 13px !important;
  line-height: 1.35 !important;
  text-decoration: none !important;
  white-space: normal !important;
  min-width: 0 !important;
}
html.ft-v2-sidebar .main-navbar .main-navbar-search .tt-suggestion > span {
  min-width: 0 !important;
  overflow: hidden !important;
  text-overflow: ellipsis !important;
  color: inherit !important;
  font-size: 13px !important;
  line-height: 1.35 !important;
}
html.ft-v2-sidebar
  .main-navbar
  .main-navbar-search
  .tt-suggestion
  .search-user-picture {
  flex: none !important;
  width: 28px !important;
  height: 28px !important;
  border-radius: 50% !important;
  background-size: cover !important;
  background-position: center !important;
  background-repeat: no-repeat !important;
  border: 1px solid
    color-mix(in srgb, CanvasText 12%, transparent) !important;
}
html.ft-v2-sidebar .main-navbar .main-navbar-search .tt-suggestion a {
  display: block !important;
  color: inherit !important;
  text-decoration: none !important;
}
html.ft-v2-sidebar .main-navbar .main-navbar-search .tt-suggestion:hover,
html.ft-v2-sidebar .main-navbar .main-navbar-search .tt-cursor {
  background: color-mix(in srgb, CanvasText 9%, transparent) !important;
  color: CanvasText !important;
}
html.ft-v2-sidebar .main-navbar .main-navbar-search .tt-suggestion .text-legacy-main,
html.ft-v2-sidebar .main-navbar .main-navbar-search .tt-suggestion strong,
html.ft-v2-sidebar .main-navbar .main-navbar-search .tt-suggestion b,
html.ft-v2-sidebar .main-navbar .main-navbar-search .tt-suggestion .font-bold,
html.ft-v2-sidebar .main-navbar .main-navbar-search .tt-suggestion .tt-highlight {
  color: var(--theme-color, #00babc) !important;
  font-weight: 700 !important;
}
html.ft-v2-sidebar .main-navbar .main-navbar-search .tt-suggestion p {
  margin: 0 !important;
}

/* The account avatar lives in the sidebar; remove the top-bar account menu. */
html.ft-v2-sidebar .main-navbar-user-nav .dropdown {
  display: none !important;
}
html.ft-v2-sidebar .main-navbar-user-nav .nav-separator,
html.ft-v2-sidebar .main-navbar-user-nav .help-btn-wrapper {
  display: none !important;
}
html.ft-v2-sidebar .main-navbar .ft-topbar-login {
  height: 2.4rem !important;
  padding: 0 14px !important;
  margin-right: 16px !important;
  border-radius: 10px !important;
  color: inherit !important;
  background: color-mix(in srgb, CanvasText 8%, transparent) !important;
  border: 1px solid
    color-mix(in srgb, currentColor 14%, transparent) !important;
  font-size: 13px !important;
}
html.ft-v2-sidebar .main-navbar .ft-topbar-login:hover,
html.ft-v2-sidebar .main-navbar .ft-topbar-login:focus-visible,
html.ft-v2-sidebar[data-ft-panel="avatar"] .main-navbar .ft-topbar-login {
  background: color-mix(in srgb, var(--theme-color, #00babc) 12%, transparent) !important;
  border-color: var(--theme-color, #00babc) !important;
  color: var(--theme-color, #00babc) !important;
}

/* Notification bell: same lucide icon + green count pill as v3. */
html.ft-v2-sidebar .main-navbar .user-action.labelable {
  position: relative !important;
  display: inline-flex !important;
  align-items: center !important;
  justify-content: center !important;
  width: 2.4rem !important;
  height: 2.4rem !important;
  border-radius: 10px !important;
  background: color-mix(in srgb, CanvasText 8%, transparent) !important;
  border: 1px solid
    color-mix(in srgb, currentColor 14%, transparent) !important;
  color: inherit !important;
}
html.ft-v2-sidebar .main-navbar .user-action.labelable:hover {
  background: color-mix(in srgb, CanvasText 12%, transparent) !important;
}
html.ft-v2-sidebar .main-navbar .user-action.labelable > .fal {
  display: none !important;
}
html.ft-v2-sidebar .main-navbar .user-action.labelable::before {
  content: "" !important;
  display: block !important;
  flex: none !important;
  width: 24px !important;
  height: 24px !important;
  background-color: currentColor !important;
  -webkit-mask-image: ${bellUrl};
  mask-image: ${bellUrl};
  -webkit-mask-position: center !important;
  mask-position: center !important;
  -webkit-mask-repeat: no-repeat !important;
  mask-repeat: no-repeat !important;
  -webkit-mask-size: contain !important;
  mask-size: contain !important;
}
html.ft-v2-sidebar .main-navbar .user-action-count {
  position: absolute !important;
  top: -4px !important;
  right: -4px !important;
  margin: 0 !important;
  min-width: 18px !important;
  width: auto !important;
  height: 18px !important;
  padding: 0 5px !important;
  box-sizing: border-box !important;
  border-radius: 999px !important;
  background: #22c55e !important;
  color: #fff !important;
  font-size: 11px !important;
  font-weight: 700 !important;
  line-height: 1 !important;
  display: inline-flex !important;
  align-items: center !important;
  justify-content: center !important;
  box-shadow: 0 0 0 2px Canvas !important;
  font-variant-numeric: tabular-nums;
}
html.ft-v2-sidebar .main-navbar .user-action-count[data-counter-count="0"] {
  display: none !important;
}

/* v2 notification dropdown, matching the v3 notification menu / search results. */
html.ft-v2-sidebar .notifications-container {
  width: min(370px, calc(100vw - 24px)) !important;
  padding: 6px !important;
  border-radius: 14px !important;
  border: 1px solid color-mix(in srgb, CanvasText 14%, transparent) !important;
  background: Canvas !important;
  color: CanvasText !important;
  box-shadow: 0 18px 44px rgba(0, 0, 0, 0.35) !important;
  overflow: hidden !important;
}
html.ft-v2-sidebar .notifications-container .notifications--header {
  display: flex !important;
  align-items: center !important;
  justify-content: space-between !important;
  gap: 10px !important;
  padding: 8px 10px 7px !important;
  border-bottom: 1px solid
    color-mix(in srgb, CanvasText 12%, transparent) !important;
}
html.ft-v2-sidebar .notifications-container .notifications--header > span {
  all: unset;
  font-size: 11px !important;
  font-weight: 700 !important;
  letter-spacing: 0.08em !important;
  text-transform: uppercase !important;
  color: color-mix(in srgb, CanvasText 55%, transparent) !important;
}
html.ft-v2-sidebar .notifications-container .notifications--header > a {
  font-size: 11px !important;
  font-weight: 600 !important;
  letter-spacing: 0.04em !important;
  text-transform: uppercase !important;
  color: var(--theme-color, #00babc) !important;
  text-decoration: none !important;
  white-space: nowrap;
}
html.ft-v2-sidebar .notifications-container .notifications--header > a:hover {
  text-decoration: underline !important;
}
html.ft-v2-sidebar .notifications-container .menu-drop-list {
  list-style: none !important;
  margin: 4px 0 0 !important;
  padding: 0 10px 0 0 !important;
  max-height: min(60vh, 420px) !important;
  overflow-y: auto !important;
  overscroll-behavior: contain;
}
html.ft-v2-sidebar .notifications-container .menu-drop-item {
  margin: 0 !important;
  padding: 0 !important;
  list-style: none !important;
}
html.ft-v2-sidebar .notifications-container .menu-drop-item > a {
  display: block !important;
  padding: 8px 10px !important;
  margin-bottom: 2px !important;
  border-radius: 8px !important;
  color: CanvasText !important;
  text-decoration: none !important;
}
html.ft-v2-sidebar .notifications-container .menu-drop-item > a:hover {
  background: color-mix(in srgb, CanvasText 9%, transparent) !important;
}
html.ft-v2-sidebar .notifications-container .menu-drop-item:not(.read) > a {
  background: color-mix(
    in srgb,
    var(--theme-color, #00babc) 10%,
    transparent
  ) !important;
}
html.ft-v2-sidebar .notifications-container .menu-drop-content {
  position: relative !important;
  padding-right: 3rem !important;
}
html.ft-v2-sidebar .notifications-container .menu-drop-title {
  display: block !important;
  margin: 0 0 2px !important;
  font-size: 11px !important;
  font-weight: 600 !important;
  letter-spacing: 0.04em !important;
  text-transform: uppercase !important;
  color: var(--theme-color, #00babc) !important;
  line-height: 1.3 !important;
}
html.ft-v2-sidebar
  .notifications-container
  .menu-drop-item:not(.read)
  .menu-drop-title::before {
  display: none !important;
}
html.ft-v2-sidebar .notifications-container .menu-drop-text {
  margin: 0 !important;
  font-size: 13px !important;
  font-weight: 400 !important;
  line-height: 1.35 !important;
  color: CanvasText !important;
  opacity: 1 !important;
}
html.ft-v2-sidebar .notifications-container .menu-drop-created {
  position: absolute !important;
  top: 1px !important;
  right: 0 !important;
  margin: 0 !important;
  font-size: 11px !important;
  font-weight: 500 !important;
  color: color-mix(in srgb, CanvasText 55%, transparent) !important;
  white-space: nowrap !important;
  font-variant-numeric: tabular-nums;
  opacity: 1 !important;
}

/* v2 notifications page */
html.ft-v2-sidebar .container-inner-item h2.main-title:has(#notification-badge) {
  display: flex !important;
  align-items: center !important;
  gap: 10px !important;
  flex-wrap: wrap !important;
  margin: 0 0 14px !important;
  padding-bottom: 12px !important;
  border-bottom: 1px solid
    color-mix(in srgb, CanvasText 12%, transparent) !important;
  font-size: 20px !important;
  font-weight: 700 !important;
  color: CanvasText !important;
}
html.ft-v2-sidebar #notification-badge {
  display: inline-flex !important;
  align-items: center !important;
  justify-content: center !important;
  min-width: 20px !important;
  height: 20px !important;
  padding: 0 6px !important;
  border-radius: 999px !important;
  background: var(--theme-color, #00babc) !important;
  color: #fff !important;
  font-size: 11px !important;
  font-weight: 700 !important;
  line-height: 1 !important;
}
html.ft-v2-sidebar
  .container-inner-item
  h2.main-title:has(#notification-badge)
  .pull-right {
  float: none !important;
  margin-left: auto !important;
  display: flex !important;
  align-items: center !important;
}
html.ft-v2-sidebar
  .container-inner-item
  h2.main-title:has(#notification-badge)
  .notification-btn,
html.ft-v2-sidebar #read-notification-form {
  height: 32px !important;
  padding: 0 12px !important;
  border-radius: 10px !important;
  border: 1px solid
    color-mix(in srgb, CanvasText 14%, transparent) !important;
  background: color-mix(in srgb, CanvasText 6%, transparent) !important;
  color: CanvasText !important;
  font-size: 12px !important;
  font-weight: 600 !important;
  text-transform: none !important;
  box-shadow: none !important;
  cursor: pointer !important;
}
html.ft-v2-sidebar
  .container-inner-item
  h2.main-title:has(#notification-badge)
  .notification-btn:hover,
html.ft-v2-sidebar #read-notification-form:hover {
  background: color-mix(
    in srgb,
    var(--theme-color, #00babc) 12%,
    transparent
  ) !important;
  border-color: var(--theme-color, #00babc) !important;
  color: var(--theme-color, #00babc) !important;
}
html.ft-v2-sidebar ul#notification-list {
  list-style: none !important;
  margin: 0 !important;
  padding: 0 !important;
  display: flex !important;
  flex-direction: column !important;
  gap: 8px !important;
}
/* Pagination: same centered chip row as the projects pages. */
html.ft-v2-sidebar ul#notification-list > ul.pagination,
html.ft-v2-sidebar #notification-list ul.pagination {
  list-style: none !important;
  display: flex !important;
  flex-direction: row !important;
  flex-wrap: wrap !important;
  justify-content: center !important;
  align-items: center !important;
  gap: 6px !important;
  width: 100% !important;
  margin: 14px 0 !important;
  padding: 0 !important;
}
html.ft-v2-sidebar #notification-list .pagination li {
  display: inline-flex !important;
  flex: 0 0 auto !important;
  min-width: 2rem !important;
  list-style: none !important;
  margin: 0 !important;
  padding: 0 !important;
}
html.ft-v2-sidebar #notification-list .pagination li a,
html.ft-v2-sidebar #notification-list .pagination li span {
  display: inline-flex !important;
  align-items: center !important;
  justify-content: center !important;
  min-width: 2rem !important;
  height: 2rem !important;
  margin: 0 !important;
  padding: 0 10px !important;
  border-radius: 10px !important;
  border: 1px solid
    color-mix(in srgb, CanvasText 14%, transparent) !important;
  background: color-mix(in srgb, CanvasText 4%, transparent) !important;
  color: CanvasText !important;
  font-size: 0.8rem !important;
  font-weight: 600 !important;
  text-decoration: none !important;
}
html.ft-v2-sidebar #notification-list .pagination li a:hover,
html.ft-v2-sidebar #notification-list .pagination li span:hover {
  background: color-mix(in srgb, CanvasText 10%, transparent) !important;
}
html.ft-v2-sidebar #notification-list .pagination li.active a,
html.ft-v2-sidebar #notification-list .pagination li.active span {
  border-color: transparent !important;
  background: var(--theme-color, #00babc) !important;
  color: #fff !important;
}
html.ft-v2-sidebar #notification-list .pagination li.disabled a,
html.ft-v2-sidebar #notification-list .pagination li.disabled span,
html.ft-v2-sidebar #notification-list .pagination li.gap a {
  opacity: 0.4 !important;
  pointer-events: none !important;
}
html.ft-v2-sidebar a.notification-link {
  display: block !important;
  margin: 0 !important;
  padding: 0 !important;
  border-radius: 12px !important;
  border: 1px solid
    color-mix(in srgb, CanvasText 12%, transparent) !important;
  background: color-mix(in srgb, CanvasText 3%, transparent) !important;
  color: CanvasText !important;
  text-decoration: none !important;
  overflow: hidden !important;
  transition: background-color 0.15s, border-color 0.15s !important;
}
html.ft-v2-sidebar a.notification-link:hover {
  background: color-mix(in srgb, CanvasText 7%, transparent) !important;
  border-color: color-mix(
    in srgb,
    var(--theme-color, #00babc) 35%,
    transparent
  ) !important;
}
html.ft-v2-sidebar #notification-list .notification-item {
  display: flex !important;
  align-items: flex-start !important;
  justify-content: space-between !important;
  gap: 12px !important;
  margin: 0 !important;
  padding: 10px 12px !important;
  list-style: none !important;
  border: 0 !important;
  background: transparent !important;
}
html.ft-v2-sidebar #notification-list .notification-item--body {
  flex: 1 !important;
  min-width: 0 !important;
  font-size: 13px !important;
  font-weight: 400 !important;
  line-height: 1.4 !important;
  color: CanvasText !important;
}
html.ft-v2-sidebar #notification-list .notification-item--header {
  margin: 0 0 3px !important;
}
html.ft-v2-sidebar #notification-list .notification--title {
  margin: 0 !important;
  font-size: 11px !important;
  font-weight: 700 !important;
  letter-spacing: 0.04em !important;
  text-transform: uppercase !important;
  line-height: 1.3 !important;
  color: var(--theme-color, #00babc) !important;
}
html.ft-v2-sidebar #notification-list .notification-item--footer {
  flex: none !important;
}
html.ft-v2-sidebar #notification-list .notification-item--footer .small,
html.ft-v2-sidebar #notification-list .notification-item--footer span {
  font-size: 11px !important;
  font-weight: 500 !important;
  color: color-mix(in srgb, CanvasText 55%, transparent) !important;
  white-space: nowrap !important;
  font-variant-numeric: tabular-nums;
}
html.ft-v2-sidebar[data-ft-panel="meta"] .main-left-navbar a[href^="https://meta.intra.42.fr"],
html.ft-v2-sidebar[data-ft-panel="projects"] .main-left-navbar a[href^="https://projects.intra.42.fr"] {
  color: var(--left-navbar-icon-color-active, #fff) !important;
  opacity: 1 !important;
}
`;
}

function injectStyle(): void {
  if (document.getElementById(STYLE_ID)) return;
  const style = document.createElement("style");
  style.id = STYLE_ID;
  style.textContent = buildCss();
  (document.head ?? document.documentElement).appendChild(style);
}

export function initV2Sidebar(): void {
  if (_started || !document.documentElement) return;
  _started = true;
  injectStyle();
  document.documentElement.classList.add("ft-v2-sidebar");
}
