/**
 * Shared Intra chrome, applied on every intranet page: pinned top bar (so the
 * logo and search stay visible), the avatar/bell chips, and no "Have a
 * problem?" link.
 */

const STYLE_ID = "ft-intra-chrome-styles";
const HEIGHT_VAR = "--ft-navbar-height";

const CSS = `
/* Intra lets the top bar scroll away while its logo stays behind: fix the
   whole bar and offset the page by its measured height. */
.main-navbar {
  position: fixed !important;
  top: 0 !important;
  left: 0 !important;
  right: 0 !important;
  z-index: 1030 !important;
  /* One flex row: logo/search on the left, bell/avatar on the right. */
  display: flex !important;
  flex-wrap: nowrap !important;
  align-items: center !important;
  justify-content: space-between !important;
  gap: 8px;
}
body:has(.main-navbar) {
  padding-top: var(--ft-navbar-height, 56px) !important;
}

/* "Have a problem?" link: the meta help article is not useful. */
.help-btn,
.btn:has(> .help-btn),
.btn:has(.help-btn),
.help-btn-wrapper:has(.help-btn) {
  display: none !important;
}

/* Top-right user menu: the bell is a chip, the counter rides its corner. */
.main-navbar .user-action.labelable {
  position: relative;
  display: inline-flex;
  flex: none;
  align-items: center;
  justify-content: center;
  align-self: center;
  width: 2.4rem;
  height: 2.4rem;
  margin: 0 !important;
  border-radius: 10px;
  border: 0;
  background: color-mix(in srgb, CanvasText 8%, transparent);
  color: inherit;
  text-decoration: none;
}
.main-navbar .user-action.labelable:hover {
  background: color-mix(in srgb, CanvasText 12%, transparent);
}
.main-navbar .user-action.labelable > .fal {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  font-size: 1.1rem;
  line-height: 1;
}
.main-navbar .user-action-count {
  position: absolute;
  top: -5px;
  right: -5px;
  min-width: 1.15rem;
  height: 1.15rem;
  padding: 0 3px;
  border-radius: 10px;
  background: var(--theme-color, #00babc);
  color: #fff;
  font-size: 0.62rem;
  font-weight: 700;
  line-height: 1;
  align-items: center;
  justify-content: center;
}
.main-navbar .user-action-count[data-counter-count="0"] {
  display: none !important;
}
.user-actions .user-action-count {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  min-width: 1.1rem;
  height: 1.1rem;
  padding: 0 4px;
  border-radius: 10px;
  font-size: 0.68rem;
  font-weight: 700;
  line-height: 1;
}
/* Navbar avatar: the rounded square used by the comment avatars. */
.user-profile-picture {
  width: 2rem;
  height: 2rem;
  border-radius: 9px !important;
  background-size: cover;
  background-position: center;
  background-repeat: no-repeat;
}
.main-navbar .user-profile-picture,
.main-navbar-user-nav .user-profile-picture,
.main-navbar .dropdown > a > .user-profile-picture {
  width: 2rem;
  height: 2rem;
  border-radius: 9px !important;
  background-size: cover !important;
  background-position: center !important;
  background-repeat: no-repeat !important;
}

/* User menu trigger avatar: same rounded square as the comment avatars. */
.main-navbar-user-nav .dropdown > a .bg-image-item,
.main-navbar-user-nav .dropdown > a img {
  display: block;
  flex: none;
  width: 2rem !important;
  height: 2rem !important;
  border-radius: 9px !important;
  background-size: cover !important;
  background-position: center !important;
  background-repeat: no-repeat !important;
  object-fit: cover;
}

/* User menu: login + avatar as one chip, dropdown as a card. */
.main-navbar-user-nav .dropdown > a {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  padding: 3px 10px 3px 12px;
  border: 0;
  border-radius: 10px;
  background: color-mix(in srgb, CanvasText 8%, transparent);
  color: inherit;
  text-decoration: none;
}
.main-navbar-user-nav .dropdown > a:hover,
.main-navbar-user-nav .dropdown.open > a {
  background: color-mix(in srgb, currentColor 8%, transparent);
}
.main-navbar-user-nav .dropdown > a > span[data-login] {
  align-self: center;
  font-size: 0.92rem;
  font-weight: 600;
  line-height: 1.4;
  white-space: nowrap;
}
.main-navbar-user-nav .dropdown-menu {
  min-width: 12rem;
  margin-top: 8px;
  padding: 6px;
  border: 1px solid color-mix(in srgb, CanvasText 14%, transparent);
  border-radius: 10px;
  background: Canvas;
  color: CanvasText;
  box-shadow: 0 10px 26px rgba(0, 0, 0, 0.22);
}
.main-navbar-user-nav .dropdown-menu {
  text-align: left !important;
}
.main-navbar-user-nav .dropdown-menu > li > a {
  position: relative;
  justify-content: flex-start;
  text-align: left !important;
  display: flex;
  align-items: center;
  gap: 8px;
  min-height: 1.9rem;
  /* Fixed icon gutter: entries without an icon line up with the others. */
  padding: 6px 10px 6px 32px;
  border-radius: 8px;
  color: inherit;
  font-size: 0.83rem;
  line-height: 1.4;
  text-decoration: none;
}
.main-navbar-user-nav .dropdown-menu > li > a > [class^="icon"],
.main-navbar-user-nav .dropdown-menu > li > a > [class*=" icon"] {
  position: absolute;
  left: 11px;
  top: 50%;
  display: inline-flex;
  align-items: center;
  transform: translateY(-50%);
  opacity: 0.75;
}
/* Hairline divider between entries; Logout stays set apart at the bottom. */
.main-navbar-user-nav .dropdown-menu > li + li {
  margin-top: 4px;
  padding-top: 4px;
  border-top: 1px solid color-mix(in srgb, CanvasText 10%, transparent);
}
.main-navbar-user-nav .dropdown-menu > li > a[href*="sign_out"],
.main-navbar-user-nav .dropdown-menu > li > a[href*="sign_out"] b {
  color: var(--fail-color, #d8636f) !important;
}
.main-navbar-user-nav .dropdown-menu > li > a[href*="sign_out"]:hover {
  background: color-mix(in srgb, var(--fail-color, #d8636f) 14%, transparent);
}
.main-navbar-user-nav .dropdown-menu > li > a:hover {
  background: color-mix(in srgb, currentColor 8%, transparent);
}
/* The help button is hidden, so its divider only left dead space at the
   right edge: without it the bell/login sit closer to the corner. */
.main-navbar-user-nav .nav-separator {
  display: none !important;
}

/* Top bar layout: logo, centred search, user menu on the right. */
.main-navbar-left {
  display: flex;
  flex: 1 1 auto;
  flex-wrap: nowrap !important;
  align-items: center;
  gap: 10px;
  min-width: 0;
}
.main-navbar-user-nav {
  display: flex;
  flex: none;
  align-items: center;
  gap: 8px;
}
.main-navbar-user-nav .user-actions {
  display: flex;
  align-items: center;
  height: 100%;
  margin: 0;
}
.main-navbar-user-nav .user-actions > li {
  display: flex;
  align-items: center;
  margin: 0 !important;
}
.main-navbar-left .main-navbar-search {
  flex: 1 1 auto;
  margin: 0 auto !important;
}

/* Top bar: logo, search and its suggestions in the chip language. */
.main-navbar-logo {
  display: flex;
  flex: none;
  align-items: center;
  justify-content: center;
}
.main-navbar-logo img {
  display: block;
  width: auto;
  height: 1.75rem;
  margin: 0 auto;
}
/* Keep Intra's visibility rules (.hidden-sidebars/.hidden-xs): only pad the
   icons when they are actually shown. */
.main-navbar .main-menu-trigger,
.main-navbar .search-mobile-button {
  padding: 6px;
  border-radius: 10px;
  line-height: 1;
  color: inherit;
  cursor: pointer;
}
.main-navbar .main-menu-trigger:hover,
.main-navbar .search-mobile-button:hover {
  background: color-mix(in srgb, currentColor 8%, transparent);
}
.main-navbar-search {
  /* The form is a full-height block: the inline-block typeahead landed on the
     baseline and dropped below the bar. Flex keeps it on the same line. */
  display: flex !important;
  align-items: center;
  line-height: 0;
  min-width: 0;
  width: auto;
}
.main-navbar-search .twitter-typeahead {
  flex: 1 1 auto;
  width: 100% !important;
  min-width: 0;
}
.main-navbar-search .search-input,
.main-navbar-search .tt-input,
.main-navbar-search .tt-hint {
  width: 100% !important;
  max-width: none !important;
  /* Without border-box the 12px padding + border overflow the form and eat
     the gap before the bell. */
  box-sizing: border-box !important;
  margin: 0 !important;
  left: 0 !important;
}
.main-navbar-search .search-input {
  height: 2.2rem;
  padding: 0 12px;
  border: 1px solid color-mix(in srgb, CanvasText 16%, transparent);
  border-radius: 10px;
  background: color-mix(in srgb, Canvas 96%, CanvasText 4%);
  color: CanvasText;
  font-size: 0.85rem;
  line-height: 2.2rem;
}
.main-navbar-search .search-input::placeholder {
  color: color-mix(in srgb, CanvasText 55%, transparent);
  opacity: 1;
}
.main-navbar-search .search-input:focus {
  outline: none;
  border-color: color-mix(in srgb, var(--theme-color, #00babc) 60%, transparent);
  box-shadow: 0 0 0 3px
    color-mix(in srgb, var(--theme-color, #00babc) 16%, transparent);
}
.main-navbar-search .tt-menu {
  margin-top: 6px;
  padding: 4px;
  border: 1px solid color-mix(in srgb, CanvasText 14%, transparent);
  border-radius: 10px;
  background: Canvas;
  color: CanvasText;
  box-shadow: 0 10px 26px rgba(0, 0, 0, 0.22);
  overflow: hidden;
}
.main-navbar-search .tt-suggestion {
  padding: 6px 10px;
  border-radius: 8px;
  font-size: 0.82rem;
  line-height: 1.4;
}
.main-navbar-search .tt-suggestion:hover,
.main-navbar-search .tt-cursor {
  background: color-mix(in srgb, currentColor 8%, transparent);
}

/* Notification dropdown header. */
/* Every dropdown keeps a visible border, wherever Intra renders it. */
/* Panels: the same tint as a hovered item, no outline. */
.dropdown-menu,
.notifications-container,
.notifications-dropdown,
.notifications,
[data-notification-drop] + .dropdown-menu {
  border: 1px solid color-mix(in srgb, CanvasText 14%, transparent) !important;
  background: Canvas !important;
  box-shadow: 0 10px 26px rgba(0, 0, 0, 0.22) !important;
}

/* Dropdown surface (user menu, notifications): rounded card, anchored to the
   right edge of its trigger so it stays inside the viewport. */
.main-navbar .dropdown-menu {
  left: auto !important;
  right: 0 !important;
  border: 1px solid color-mix(in srgb, CanvasText 14%, transparent);
  border-radius: 10px;
  overflow: hidden;
}
/* Triggers stay vertically centred in the bar whatever their height. */
.main-navbar .dropdown,
.main-navbar .dropdown > a,
.main-navbar .user-actions > li {
  display: flex;
  align-items: center;
}
.notifications-container {
  border-radius: 10px;
}

.notifications-container > span {
  display: inline-block;
  padding: 2px 4px;
  font-size: 0.72rem;
  font-weight: 700;
  letter-spacing: 0.06em;
  text-transform: uppercase;
  opacity: 0.55;
}
.notifications-container > a {
  float: right;
  padding: 2px 4px;
  color: var(--theme-color, #00babc) !important;
  font-size: 0.75rem;
  font-weight: 600;
  text-decoration: none;
}
.notifications-container > a:hover {
  text-decoration: underline;
}

/* Notification dropdown: compact, readable rows. */
.menu-drop-item {
  margin: 0 !important;
  padding: 0 !important;
  list-style: none;
}
.menu-drop-item > a {
  display: block;
  padding: 9px 12px;
  border-radius: 10px;
  color: inherit;
  text-decoration: none;
}
.menu-drop-item:hover > a {
  background: color-mix(in srgb, currentColor 8%, transparent);
}
.menu-drop-item:not(.read) > a {
  background: color-mix(
    in srgb,
    var(--theme-color, #00babc) 10%,
    transparent
  );
}
.menu-drop-content {
  position: relative;
  padding-right: 2.4rem;
}
.menu-drop-title {
  display: flex;
  align-items: center;
  gap: 6px;
  font-size: 0.85rem;
  font-weight: 700;
  line-height: 1.3;
}
.menu-drop-item:not(.read) .menu-drop-title::before {
  content: "";
  flex: none;
  width: 6px;
  height: 6px;
  border-radius: 50%;
  background: var(--theme-color, #00babc);
}
.menu-drop-text {
  margin-top: 2px;
  font-size: 0.8rem;
  line-height: 1.45;
  opacity: 0.8;
}
.menu-drop-created {
  position: absolute;
  top: 1px;
  right: 0;
  font-size: 0.7rem;
  font-weight: 600;
  line-height: 1.4;
  white-space: nowrap;
  opacity: 0.55;
}
`;

function injectStyles(): void {
  if (document.getElementById(STYLE_ID)) return;
  const style = document.createElement("style");
  style.id = STYLE_ID;
  style.textContent = CSS;
  (document.head ?? document.documentElement).appendChild(style);
}

function pinNavbar(): void {
  const navbar = document.querySelector<HTMLElement>(".main-navbar");
  if (!navbar || navbar.dataset.ftPinned) return;
  navbar.dataset.ftPinned = "1";

  const apply = (): void => {
    const height = Math.round(navbar.getBoundingClientRect().height);
    if (!height) return;
    document.documentElement.style.setProperty(HEIGHT_VAR, `${height}px`);
  };

  apply();
  new ResizeObserver(apply).observe(navbar);
}

/**
 * Intra ships the navbar search with `autofocus`: every reload steals focus
 * and pops the mobile keyboard. Drop the attribute and blur it on load.
 */
function unfocusSearch(): void {
  const release = (): void => {
    for (const input of document.querySelectorAll<HTMLInputElement>(
      ".main-navbar-search .search-input, .main-navbar-search .tt-input",
    )) {
      input.removeAttribute("autofocus");
      if (document.activeElement === input) input.blur();
    }
  };
  release();
  window.addEventListener("load", release);
  window.setTimeout(release, 300);
  window.setTimeout(release, 1200);
}

export function initIntraChrome(): void {
  injectStyles();
  pinNavbar();
  unfocusSearch();
  // Intra sometimes mounts the bar after the first run.
  if (!document.querySelector(".main-navbar") && document.body) {
    const observer = new MutationObserver(() => {
      if (!document.querySelector(".main-navbar")) return;
      observer.disconnect();
      pinNavbar();
    });
    observer.observe(document.body, { childList: true, subtree: true });
  }
}
