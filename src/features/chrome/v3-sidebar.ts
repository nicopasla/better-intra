/**
 * v3 sidebar tools (beta flag `v2`).
 *
 * Adds a small tools strip at the bottom of the v3 rail: Friends (docked next
 * to the rail), Projects (a floating panel fed by the projects site's own
 * sidebar), More (E-learning, Forum, Companies, hidden from the rail) and the
 * profile avatar (with a small menu). Secondary apps are hidden with pure CSS
 * (no React nodes touched); the native Projects rail icon opens the panel on a
 * plain click and keeps navigating on modifier/middle clicks.
 */
import { html, render } from "lit-html";
import { unsafeHTML } from "lit-html/directives/unsafe-html.js";
import { getConfig } from "../../config.ts";
import { IS_PROFILE_V3 } from "../../hosts.ts";
import {
  MOVED_LINKS,
  matchMovedLink,
  movedLinkSelector,
} from "./moved-links.ts";
import {
  FALLBACK_PROJECTS_MENU,
  PROJECTS_HOME,
  parseProjectsMenu,
  parseSidebarMenu,
  type ProjectsMenuGroup,
} from "./projects-menu.ts";
import {
  injectFriendsWidget,
  isFriendsWidgetMounted,
  setFriendsPanelOpen,
  setFriendsWidgetRailMode,
} from "../friends/friends.ui.ts";
import { getLoginFromPage } from "../../utils/profile-login.ts";
import { getBadgeUrl } from "../profile/badges.ts";
import FRIENDS_SVG from "../../assets/svg/user-group.svg?raw";
import PROJECTS_SVG from "../../assets/svg/graph-star.svg?raw";
import USER_SVG from "../../assets/svg/user-lucide.svg?raw";
import COMPASS_SVG from "../../assets/svg/compass.svg?raw";
import SHOPPING_CART_SVG from "../../assets/svg/shopping-cart.svg?raw";
import BELL_SVG from "../../assets/svg/bell-lucide.svg?raw";
import SEARCH_SVG from "../../assets/svg/search-lucide.svg?raw";
import EXTERNAL_LINK_SVG from "../../assets/svg/external-link.svg?raw";

const RAIL_SELECTOR =
  ".fixed.top-0.flex.flex-col.items-center.w-20.z-50";
const STYLE_ID = "ft-v3-sidebar-style";
const TOOLS_ID = "ft-sidebar-tools";
const PANEL_HOST_ID = "ft-sidebar-panels-host";
const FRIENDS_HOST_ID = "friends-widget-host";
const PROJECTS_MENU_TTL = 10 * 60_000;
const META_HOME = "https://meta.intra.42.fr/";
const FALLBACK_META_MENU: ProjectsMenuGroup[] = [
  {
    title: "Meta",
    items: [
      { name: "Cluster maps", href: "https://meta.intra.42.fr/clusters" },
      { name: "Meta home", href: META_HOME },
    ],
  },
];

type PanelName = "friends" | "projects" | "meta" | "avatar";
type MovedItem = { label: string; href: string };
type AvatarInfo = { login: string | null; src: string | null; href: string };

interface ProjectsState {
  status: "idle" | "loading" | "ready" | "error";
  menu: ProjectsMenuGroup[];
}

let _started = false;
let _rail: HTMLElement | null = null;
let _resizeObserver: ResizeObserver | null = null;
let _tools: HTMLElement | null = null;
let _panelHost: HTMLElement | null = null;
let _panelShadow: ShadowRoot | null = null;
let _panelRoot: HTMLElement | null = null;
let _active: PanelName | null = null;
let _friendsEnabled = true;
let _railHasProjectsLink = false;
let _movedLinks: MovedItem[] = [];
let _projects: ProjectsState = { status: "idle", menu: [] };
let _projectsCache: { at: number; menu: ProjectsMenuGroup[] } | null = null;
let _meta: ProjectsState = { status: "idle", menu: [] };
let _metaCache: { at: number; menu: ProjectsMenuGroup[] } | null = null;
let _avatar: AvatarInfo | null = null;
let _slotsUrl: string | null = null;
let _slotsLoaded = false;
let _friendsOnline = 0;
let _anchorRect: DOMRect | null = null;
let _panelUnder = false;
let _lastHref = location.href;

// ---------- styles ----------

function railIconRule(selector: string, svg: string): string {
  const shape = svg.replace(/stroke="currentColor"/g, 'stroke="#000"');
  const url = `url("data:image/svg+xml,${encodeURIComponent(shape)}")`;
  return selector
    .split(",")
    .map((part) => {
      const anchor = `html.ft-v3-sidebar ${RAIL_SELECTOR} ${part.trim()}`;
      return `${anchor} > svg { display: none !important; }
${anchor}::before {
  content: "";
  display: block;
  flex: none;
  width: 25px;
  height: 25px;
  background-color: hsl(var(--foreground, 0 0% 0%));
  -webkit-mask-image: ${url};
  mask-image: ${url};
  -webkit-mask-position: center;
  mask-position: center;
  -webkit-mask-repeat: no-repeat;
  mask-repeat: no-repeat;
  -webkit-mask-size: contain;
  mask-size: contain;
}
${anchor}:hover::before {
  background-color: hsl(var(--primary, 199 89% 48%));
}`;
    })
    .join("\n");
}

function buildCss(): string {
  const rail = RAIL_SELECTOR;
  const bellShape = BELL_SVG.replace(/stroke="currentColor"/g, 'stroke="#000"');
  const bellUrl = `url("data:image/svg+xml,${encodeURIComponent(bellShape)}")`;
  const searchShape = SEARCH_SVG.replace(
    /stroke="currentColor"/g,
    'stroke="#000"',
  );
  const searchUrl = `url("data:image/svg+xml,${encodeURIComponent(searchShape)}")`;
  const bellCss = `
html.ft-v3-sidebar [data-ft-bell] > div > svg {
  display: none !important;
}
html.ft-v3-sidebar [data-ft-bell] > div::before {
  content: "";
  display: block;
  flex: none;
  width: 24px;
  height: 24px;
  background-color: hsl(var(--foreground, 0 0% 0%));
  -webkit-mask-image: ${bellUrl};
  mask-image: ${bellUrl};
  -webkit-mask-position: center;
  mask-position: center;
  -webkit-mask-repeat: no-repeat;
  mask-repeat: no-repeat;
  -webkit-mask-size: contain;
  mask-size: contain;
}
html.ft-v3-sidebar [data-ft-bell] .user-action-count {
  display: none !important;
}
html.ft-v3-sidebar [data-ft-bell] .user-action-count[data-ft-count] {
  display: inline-flex !important;
  align-items: center;
  justify-content: center;
  position: absolute !important;
  top: -4px !important;
  right: -4px !important;
  margin: 0 !important;
  min-width: 18px;
  height: 18px;
  padding: 0 5px;
  box-sizing: border-box;
  border-radius: 999px !important;
  background: #22c55e !important;
  color: #fff !important;
  font-size: 11px !important;
  font-weight: 700 !important;
  line-height: 1 !important;
  box-shadow: 0 0 0 2px hsl(var(--background, #fff));
  font-variant-numeric: tabular-nums;
}
html.ft-v3-sidebar [data-ft-bell] .user-action-count[data-ft-count] span {
  color: #fff !important;
  font-size: 11px !important;
  font-weight: 700 !important;
}
html.ft-v3-sidebar [data-ft-bell] .user-action-count:not([data-ft-count]):after {
  display: none !important;
}
html.ft-v3-sidebar [data-ft-search-icon] > svg {
  display: none !important;
}
html.ft-v3-sidebar [data-ft-search-icon]::before {
  content: "";
  display: block;
  flex: none;
  width: 22px;
  height: 22px;
  background-color: hsl(var(--foreground, 0 0% 0%));
  -webkit-mask-image: ${searchUrl};
  mask-image: ${searchUrl};
  -webkit-mask-position: center;
  mask-position: center;
  -webkit-mask-repeat: no-repeat;
  mask-repeat: no-repeat;
  -webkit-mask-size: contain;
  mask-size: contain;
}
html.ft-v3-sidebar [data-ft-search-bar] {
  align-items: center;
  flex: 0 0 auto !important;
  gap: 8px;
  margin-top: auto;
  margin-bottom: auto;
  height: 40px !important;
  padding: 0 12px;
  box-sizing: border-box;
  border-radius: 12px;
  background-color: hsl(var(--bi-input, var(--input, 220 20% 12%))) !important;
  background-image: none !important;
  border: 1px solid hsl(var(--border, 220 20% 18%)) !important;
  color: hsl(var(--foreground, 213 31% 91%)) !important;
  transition: border-color 0.15s, box-shadow 0.15s;
}
html.ft-v3-sidebar [data-ft-search-bar]:focus-within {
  border-color: hsl(var(--ring, var(--primary, 199 89% 48%))) !important;
  box-shadow: 0 0 0 3px
    hsl(var(--ring, var(--primary, 199 89% 48%)) / 0.18);
}
html.ft-v3-sidebar [data-ft-search-bar] > div:has(> input[type="search"]) {
  background-color: transparent !important;
  background-image: none !important;
  height: 100% !important;
  align-items: center;
}
html.ft-v3-sidebar [data-ft-search-bar] input[type="search"] {
  background-color: transparent !important;
  background-image: none !important;
  border: 0 !important;
  outline: none !important;
  box-shadow: none !important;
  height: 100% !important;
  padding: 0 !important;
  color: hsl(var(--foreground, 213 31% 91%)) !important;
  font-size: 14px !important;
  line-height: 1 !important;
  -webkit-appearance: none;
  appearance: none;
}
html.ft-v3-sidebar [data-ft-search-bar] input[type="search"]::placeholder {
  color: hsl(var(--muted-foreground, 220 10% 60%)) !important;
  opacity: 1 !important;
}
html.ft-v3-sidebar [data-ft-search-bar] input[type="search"]::-webkit-search-cancel-button {
  -webkit-appearance: none;
  appearance: none;
}

/* Search results dropdown */
html.ft-v3-sidebar [data-ft-search-wrap] {
  position: relative;
}
html.ft-v3-sidebar [data-ft-search-wrap] > div:not([data-ft-search-bar]) {
  position: absolute !important;
  top: 54px !important;
  left: 0 !important;
  right: 0 !important;
  z-index: 60;
  width: auto !important;
  max-width: none !important;
  max-height: min(60vh, 420px) !important;
  margin: 0 !important;
  display: flex !important;
  flex-direction: column !important;
  overflow: hidden !important;
  border-radius: 14px !important;
  border: 1px solid hsl(var(--border, 220 20% 18%)) !important;
  background: hsl(var(--popover, var(--card, 220 20% 10%))) !important;
  color: hsl(var(--popover-foreground, var(--foreground, 213 31% 91%))) !important;
  box-shadow: 0 18px 44px rgba(0, 0, 0, 0.35) !important;
}
html.ft-v3-sidebar [data-ft-search-wrap] > div:not([data-ft-search-bar]) > * {
  background: transparent !important;
  max-height: inherit !important;
  width: 100% !important;
  border-radius: 0 !important;
}
html.ft-v3-sidebar [data-ft-search-wrap] [data-radix-scroll-area-viewport] {
  background: transparent !important;
}
html.ft-v3-sidebar [data-ft-search-wrap] [data-radix-scroll-area-viewport] > div {
  display: block !important;
  width: 100% !important;
  min-width: 0 !important;
}
html.ft-v3-sidebar [data-ft-search-wrap] h3.font-thin {
  margin: 0 !important;
  padding: 10px 14px 4px !important;
  font-size: 11px !important;
  font-weight: 700 !important;
  line-height: 1.2 !important;
  letter-spacing: 0.08em !important;
  text-transform: uppercase !important;
  color: hsl(var(--muted-foreground, 220 10% 60%)) !important;
}
html.ft-v3-sidebar [data-ft-search-wrap] h3 + div {
  display: flex !important;
  flex-direction: column !important;
  gap: 2px !important;
  width: 100% !important;
  padding: 2px 6px 8px !important;
  border-top: 0 !important;
}
html.ft-v3-sidebar [data-ft-search-wrap] h3 + div > a {
  display: block !important;
  border-radius: 8px !important;
  text-decoration: none !important;
  color: hsl(var(--foreground, 213 31% 91%)) !important;
}
html.ft-v3-sidebar [data-ft-search-wrap] h3 + div > a:hover,
html.ft-v3-sidebar [data-ft-search-wrap] h3 + div > a:focus-visible {
  background: hsl(var(--muted, 220 20% 15%)) !important;
}
html.ft-v3-sidebar [data-ft-search-wrap] h3 + div > a > div {
  padding: 8px 10px !important;
  gap: 10px !important;
  color: inherit !important;
  font-size: 14px !important;
}
html.ft-v3-sidebar [data-ft-search-wrap] h3 + div > a .text-legacy-main,
html.ft-v3-sidebar [data-ft-search-wrap] h3 + div > a p {
  color: inherit !important;
}
html.ft-v3-sidebar [data-ft-search-wrap] h3 + div > a .font-bold {
  color: hsl(var(--primary, 199 89% 48%)) !important;
  font-weight: 700 !important;
}
html.ft-v3-sidebar [data-ft-search-wrap] > div:not([data-ft-search-bar]) > div:not([class*="relative"]) {
  padding: 18px 14px !important;
  color: hsl(var(--muted-foreground, 220 10% 60%)) !important;
  font-size: 13px !important;
}

/* Keep the notification popper off the right viewport edge. */
html.ft-v3-sidebar
  div[data-radix-popper-content-wrapper]:has(> [data-ft-notif-menu]) {
  padding-right: 16px !important;
  box-sizing: border-box !important;
  translate: 0 8px !important;
  background: transparent !important;
  color: inherit !important;
  box-shadow: none !important;
  outline: none !important;
}

/* Notification bell dropdown */
html.ft-v3-sidebar [data-ft-notif-menu] {
  width: min(370px, calc(100vw - 24px)) !important;
  min-width: 0 !important;
  padding: 6px 12px 6px 6px !important;
  border-radius: 14px !important;
  border: 1px solid hsl(var(--border, 220 20% 18%)) !important;
  background: hsl(var(--popover, var(--card, 220 20% 10%))) !important;
  color: hsl(var(--popover-foreground, var(--foreground, 213 31% 91%))) !important;
  box-shadow: 0 18px 44px rgba(0, 0, 0, 0.35) !important;
  overflow: hidden !important;
}
/* Radix highlights the outer role=menuitem on hover/focus with a full-width
   rectangular background; keep that transparent so only our rounded row
   link (or header link) shows the hover state. */
html.ft-v3-sidebar [data-ft-notif-menu] [role="menuitem"],
html.ft-v3-sidebar [data-ft-notif-menu] [role="menuitem"]:hover,
html.ft-v3-sidebar [data-ft-notif-menu] [role="menuitem"]:focus,
html.ft-v3-sidebar [data-ft-notif-menu] [role="menuitem"]:focus-visible,
html.ft-v3-sidebar [data-ft-notif-menu] [role="menuitem"][data-highlighted] {
  background: transparent !important;
  box-shadow: none !important;
  outline: none !important;
}
html.ft-v3-sidebar [data-ft-notif-menu] > [role="menuitem"]:first-child {
  padding: 0 !important;
}
html.ft-v3-sidebar [data-ft-notif-menu] > [role="menuitem"]:first-child a {
  display: block !important;
  padding: 8px 10px !important;
  border-radius: 8px !important;
  color: hsl(var(--muted-foreground, 220 10% 60%)) !important;
  font-size: 11px !important;
  font-weight: 700 !important;
  letter-spacing: 0.08em !important;
  text-transform: uppercase !important;
  text-decoration: none !important;
}
html.ft-v3-sidebar [data-ft-notif-menu] > [role="menuitem"]:first-child a:hover,
html.ft-v3-sidebar [data-ft-notif-menu] > [role="menuitem"]:first-child a:focus-visible {
  background: hsl(var(--muted, 220 20% 15%)) !important;
  color: hsl(var(--primary, 199 89% 48%)) !important;
}
html.ft-v3-sidebar [data-ft-notif-menu] [role="separator"] {
  height: 1px !important;
  margin: 4px 2px !important;
  background: hsl(var(--border, 220 20% 18%)) !important;
}
html.ft-v3-sidebar [data-ft-notif-menu] > div[class*="overflow-hidden"] {
  height: auto !important;
  max-height: none !important;
}
html.ft-v3-sidebar [data-ft-notif-menu] [data-radix-scroll-area-viewport] {
  height: auto !important;
  max-height: min(60vh, 420px) !important;
  overflow-y: auto !important;
  background: transparent !important;
  padding-right: 10px !important;
  box-sizing: border-box !important;
}
html.ft-v3-sidebar [data-ft-notif-menu] [data-radix-scroll-area-viewport] > div {
  display: block !important;
  width: 100% !important;
  min-width: 0 !important;
}
html.ft-v3-sidebar [data-ft-notif-menu] [data-radix-scroll-area-viewport] > div > [role="menuitem"] {
  display: block !important;
  padding: 0 !important;
  margin: 0 !important;
  color: inherit !important;
}
html.ft-v3-sidebar [data-ft-notif-menu] [data-radix-scroll-area-viewport] [role="menuitem"] > a {
  display: block !important;
  padding: 8px 10px !important;
  margin-bottom: 2px !important;
  border-radius: 8px !important;
  color: hsl(var(--foreground, 213 31% 91%)) !important;
  text-decoration: none !important;
}
html.ft-v3-sidebar [data-ft-notif-menu] [data-radix-scroll-area-viewport] [role="menuitem"] > a:hover,
html.ft-v3-sidebar [data-ft-notif-menu] [data-radix-scroll-area-viewport] [role="menuitem"] > a:focus-visible {
  background: hsl(var(--muted, 220 20% 15%)) !important;
}
html.ft-v3-sidebar [data-ft-notif-menu] [data-radix-scroll-area-viewport] [role="menuitem"] > a > div {
  gap: 3px !important;
}
html.ft-v3-sidebar [data-ft-notif-menu] [data-radix-scroll-area-viewport] [role="menuitem"] p {
  margin: 0 !important;
}
html.ft-v3-sidebar [data-ft-notif-menu] [data-radix-scroll-area-viewport] [role="menuitem"] a .text-legacy-main {
  color: hsl(var(--primary, 199 89% 48%)) !important;
  font-size: 11px !important;
  font-weight: 600 !important;
  letter-spacing: 0.04em !important;
  text-transform: uppercase !important;
}
html.ft-v3-sidebar [data-ft-notif-menu] [data-radix-scroll-area-viewport] [role="menuitem"] a div.flex-row > p:last-child {
  color: hsl(var(--muted-foreground, 220 10% 60%)) !important;
  font-size: 11px !important;
  white-space: nowrap !important;
  font-variant-numeric: tabular-nums;
}
html.ft-v3-sidebar [data-ft-notif-menu] [data-radix-scroll-area-viewport] [role="menuitem"] a > div > p:last-child {
  color: hsl(var(--foreground, 213 31% 91%)) !important;
  font-size: 13px !important;
  line-height: 1.35 !important;
}

/* Username badge in the top bar */
html.ft-v3-sidebar .ft-topbar-login {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  height: 40px;
  padding: 0 14px;
  box-sizing: border-box;
  border-radius: 12px;
  background: hsl(var(--muted, 220 20% 15%));
  border: 1px solid hsl(var(--border, 220 20% 18%));
  color: hsl(var(--foreground, 213 31% 91%));
  font-size: 13px;
  font-weight: 700;
  line-height: 1;
  white-space: nowrap;
  cursor: pointer;
  user-select: none;
  transition: background-color 0.15s, color 0.15s, border-color 0.15s;
}
html.ft-v3-sidebar .ft-topbar-login:hover,
html.ft-v3-sidebar .ft-topbar-login:focus-visible {
  background: hsl(var(--primary, 199 89% 48%) / 0.14);
  border-color: hsl(var(--primary, 199 89% 48%) / 0.4);
  color: hsl(var(--primary, 199 89% 48%));
  outline: none;
}`;
  const activeRe = `
html.ft-v3-sidebar[data-ft-panel="projects"] ${rail} a[href^="https://projects.intra.42.fr"],
html.ft-v3-sidebar[data-ft-panel="projects"] ${rail} a[href="/projects"],
html.ft-v3-sidebar[data-ft-panel="meta"] ${rail} a.py-5[href^="https://meta.intra.42.fr"] {
  color: hsl(var(--primary, 199 89% 48%)) !important;
}
html.ft-v3-sidebar[data-ft-panel="projects"] ${rail} a.py-5[href^="https://projects.intra.42.fr"]::before,
html.ft-v3-sidebar[data-ft-panel="meta"] ${rail} a.py-5[href^="https://meta.intra.42.fr"]::before {
  background-color: hsl(var(--primary, 199 89% 48%));
}`;
  const railIcons = [
    railIconRule('a.py-5[href^="https://profile-v3.intra.42.fr"]', USER_SVG),
    railIconRule('a.py-5[href^="https://projects.intra.42.fr"]', PROJECTS_SVG),
    railIconRule('a.py-5[href^="https://meta.intra.42.fr"]', COMPASS_SVG),
    railIconRule('a.py-5[href^="https://shop.intra.42.fr"]', SHOPPING_CART_SVG),
  ].join("\n");
  return `
html.ft-v3-sidebar {
  --ft-rail-w: 80px;
}
${bellCss}

html.ft-v3-declutter ${movedLinkSelector(rail)} {
  display: none !important;
}

/* The "switch back to v2" button is replaced by the sidebar tools. */
html.ft-v3-sidebar ${rail} a[href="https://profile.intra.42.fr/v3_early_access"] {
  display: none !important;
}
${activeRe}
${railIcons}

/* The top bar avatar is gone from its corner: the native trigger is kept in
   the DOM (React keeps driving it) but parked, invisible, over the sidebar's
   avatar so its dropdown opens next to the rail when our avatar forwards a
   click. Its layout slot in the top bar closes. */
html.ft-v3-sidebar [data-ft-top-avatar] {
  position: fixed !important;
  left: var(--ft-avatar-left, 0px) !important;
  top: var(--ft-avatar-top, 0px) !important;
  width: var(--ft-avatar-width, 46px) !important;
  height: var(--ft-avatar-height, 42px) !important;
  min-width: 0 !important;
  margin: 0 !important;
  padding: 0 !important;
  opacity: 0 !important;
  pointer-events: none !important;
  overflow: hidden !important;
}

#${TOOLS_ID} {
  width: 100%;
  flex: none;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 6px;
  padding: 10px 0 12px;
  box-sizing: border-box;
  user-select: none;
  -webkit-user-select: none;
}
html.ft-v3-sidebar header,
html.ft-v3-sidebar header * {
  user-select: none;
  -webkit-user-select: none;
}
#${TOOLS_ID}::before {
  content: "";
  width: 26px;
  height: 1px;
  flex: none;
  margin: 0 0 8px;
  background: hsl(var(--border, 220 20% 18%));
  opacity: 0.8;
}
.ft-tool {
  position: relative;
  display: flex;
  justify-content: center;
  width: 100%;
}
#${TOOLS_ID} [data-tool="friends"] {
  transform: translateY(-8px);
}
#${TOOLS_ID} [data-tool="friends"] .ft-tool-icon svg {
  width: 30px;
  height: 30px;
}
.ft-tool-btn {
  position: relative;
  appearance: none;
  -webkit-appearance: none;
  border: 0;
  margin: 0;
  padding: 0;
  width: 54px;
  height: 50px;
  display: grid;
  place-items: center;
  border-radius: 14px;
  background: transparent;
  color: hsl(var(--foreground, 213 31% 91%));
  cursor: pointer;
  transition: background 0.15s, color 0.15s, box-shadow 0.15s;
}
.ft-tool-btn:hover,
.ft-tool-btn:focus-visible {
  background: hsl(var(--muted, 220 20% 15%));
  color: hsl(var(--primary, 199 89% 48%));
}
.ft-tool-btn:focus-visible {
  outline: none;
  box-shadow: 0 0 0 2px hsl(var(--ring, 199 89% 48%) / 0.6);
}
html[data-ft-panel="friends"] [data-tool="friends"] .ft-tool-btn,
html[data-ft-panel="projects"] [data-tool="projects"] .ft-tool-btn,
html[data-ft-panel="avatar"] [data-tool="avatar"] .ft-tool-btn {
  background: hsl(var(--primary, 199 89% 48%) / 0.14);
  color: hsl(var(--primary, 199 89% 48%));
  box-shadow: inset 0 0 0 1px hsl(var(--primary, 199 89% 48%) / 0.28);
}
.ft-tool-icon {
  display: flex;
  align-items: center;
  justify-content: center;
}
.ft-tool-icon svg {
  width: 25px;
  height: 25px;
  display: block;
}
.ft-friend-badge {
  position: absolute;
  top: 1px;
  right: 2px;
  min-width: 18px;
  height: 18px;
  padding: 0 5px;
  box-sizing: border-box;
  border-radius: 999px;
  background: #22c55e;
  color: #fff;
  font-size: 11px;
  font-weight: 700;
  line-height: 1;
  display: grid;
  place-items: center;
  box-shadow: 0 0 0 2px hsl(var(--card, 220 20% 10%));
  pointer-events: none;
  font-variant-numeric: tabular-nums;
}
.ft-tool-label {
  position: absolute;
  top: 50%;
  left: calc(100% + 4px);
  transform: translateY(-50%);
  display: none;
  padding: 6px 10px;
  border-radius: 8px;
  background: hsl(var(--popover, 220 20% 14%));
  color: hsl(var(--popover-foreground, 213 31% 91%));
  border: 1px solid hsl(var(--border, 220 20% 18%));
  box-shadow: 0 6px 18px rgba(0, 0, 0, 0.35);
  font-size: 13px;
  font-weight: 500;
  line-height: 1.2;
  white-space: nowrap;
  pointer-events: none;
  z-index: 60;
}
.ft-tool:hover .ft-tool-label,
.ft-tool-btn:focus-visible + .ft-tool-label {
  display: block;
}
.ft-avatar-btn {
  width: 54px;
  height: 50px;
  user-select: none;
  -webkit-user-select: none;
}
.ft-avatar-frame {
  width: 100%;
  height: 100%;
  border-radius: 14px;
  overflow: hidden;
  display: grid;
  place-items: center;
  background: transparent;
  box-shadow: none;
  user-select: none;
  -webkit-user-select: none;
}
.ft-avatar-frame .ft-tool-icon svg {
  width: 28px;
  height: 28px;
}
.ft-avatar-img {
  width: 100%;
  height: 100%;
  display: block;
  object-fit: cover;
  border-radius: 14px;
  user-select: none;
  -webkit-user-select: none;
  -webkit-user-drag: none;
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

const PANEL_CSS = `
:host {
  all: initial;
}
.ft-panel-root {
  position: fixed;
  inset: 0;
  pointer-events: none;
  z-index: 2500;
  font-family: var(
    --font-sans,
    system-ui,
    -apple-system,
    "Segoe UI",
    Roboto,
    Helvetica,
    Arial,
    sans-serif
  );
}
.ft-panel {
  position: fixed;
  top: 12px;
  bottom: 12px;
  left: calc(var(--ft-rail-w, 80px) + 12px);
  width: min(340px, calc(100vw - var(--ft-rail-w, 80px) - 24px));
  box-sizing: border-box;
  display: flex;
  flex-direction: column;
  overflow: hidden;
  pointer-events: auto;
  color: hsl(var(--foreground, 213 31% 91%));
  background: hsl(var(--popover, var(--card, 220 20% 10%)));
  border: 1px solid hsl(var(--border, 220 20% 18%));
  border-radius: 16px;
  box-shadow: 0 24px 60px rgba(0, 0, 0, 0.45);
  animation: ft-panel-in 0.16s ease-out;
}
@keyframes ft-panel-in {
  from {
    opacity: 0;
    transform: translateX(-10px);
  }
}
@media (max-width: 720px) {
  .ft-panel {
    top: 8px;
    bottom: 8px;
    left: 8px;
    right: 8px;
    width: auto;
  }
}
@media (prefers-reduced-motion: reduce) {
  .ft-panel {
    animation: none;
  }
}
.ft-panel-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  padding: 12px 12px 10px 18px;
  border-bottom: 1px solid hsl(var(--border, 220 20% 18%));
  flex: none;
}
.ft-panel-title {
  font-size: 14px;
  font-weight: 700;
  letter-spacing: 0.02em;
}
.ft-panel-close {
  appearance: none;
  border: 0;
  width: 28px;
  height: 28px;
  display: grid;
  place-items: center;
  border-radius: 8px;
  background: transparent;
  color: hsl(var(--muted-foreground, 220 10% 60%));
  font-size: 17px;
  line-height: 1;
  cursor: pointer;
}
.ft-panel-close:hover {
  background: hsl(var(--muted, 220 20% 15%));
  color: hsl(var(--foreground, 213 31% 91%));
}
.ft-panel-body {
  flex: 1;
  min-height: 0;
  overflow-y: auto;
  padding: 10px 10px 14px;
}
.ft-section-title {
  padding: 8px 8px 4px;
  font-size: 11px;
  font-weight: 700;
  text-transform: uppercase;
  letter-spacing: 0.08em;
  color: hsl(var(--muted-foreground, 220 10% 60%));
}
.ft-link-list {
  display: flex;
  flex-direction: column;
  gap: 1px;
}
.ft-panel-link {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
  width: 100%;
  box-sizing: border-box;
  padding: 8px 10px;
  border: 0;
  border-radius: 9px;
  background: transparent;
  color: inherit;
  font: inherit;
  font-size: 14px;
  text-align: left;
  text-decoration: none;
  cursor: pointer;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}
.ft-panel-link:hover,
.ft-panel-link:focus-visible {
  background: hsl(var(--muted, 220 20% 15%));
  outline: none;
}
.ft-link-external::after {
  content: "";
  flex: none;
  width: 12px;
  height: 12px;
  opacity: 0.45;
  background-color: currentColor;
  -webkit-mask: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='none' stroke='black' stroke-width='2' stroke-linecap='round' stroke-linejoin='round'%3E%3Cpath d='M15 3h6v6'/%3E%3Cpath d='M10 14 21 3'/%3E%3Cpath d='M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6'/%3E%3C/svg%3E")
    center / contain no-repeat;
  mask: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='none' stroke='black' stroke-width='2' stroke-linecap='round' stroke-linejoin='round'%3E%3Cpath d='M15 3h6v6'/%3E%3Cpath d='M10 14 21 3'/%3E%3Cpath d='M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6'/%3E%3C/svg%3E")
    center / contain no-repeat;
}
.ft-panel-note {
  margin: 16px 8px;
  font-size: 13px;
  color: hsl(var(--muted-foreground, 220 10% 60%));
}
.ft-panel-foot {
  padding: 10px 18px 14px;
  border-top: 1px solid hsl(var(--border, 220 20% 18%));
  flex: none;
}
.ft-foot-link {
  display: inline-flex;
  align-items: center;
  gap: 4px;
  font-size: 12px;
  font-weight: 600;
  color: hsl(var(--muted-foreground, 220 10% 60%));
  text-decoration: none;
}
.ft-foot-icon {
  display: inline-flex;
  width: 12px;
  height: 12px;
}
.ft-foot-icon svg {
  width: 100%;
  height: 100%;
}
.ft-foot-link:hover {
  color: hsl(var(--foreground, 213 31% 91%));
  text-decoration: underline;
}
.ft-panel.ft-avatar-menu {
  top: auto;
  bottom: calc(
    100vh -
      (
        var(--ft-avatar-top, calc(100vh - 70px)) +
          var(--ft-avatar-height, 44px)
      )
  );
  left: calc(var(--ft-rail-w, 80px) + 12px);
  width: 232px;
  height: auto;
  max-height: min(60vh, 420px);
  border-radius: 12px;
}
.ft-panel.ft-avatar-menu .ft-panel-body {
  padding: 6px;
  overflow: visible;
}
.ft-panel.ft-projects-menu,
.ft-panel.ft-meta-menu {
  top: 12px;
  bottom: auto;
  height: auto;
  max-height: min(60vh, 480px);
  width: min(280px, calc(100vw - var(--ft-rail-w, 80px) - 24px));
  border-radius: 14px;
}
.ft-panel-divider {
  height: 1px;
  margin: 5px 4px;
  background: hsl(var(--border, 220 20% 18%));
}
.ft-panel-danger {
  color: hsl(var(--destructive, 0 84% 60%));
}
.ft-panel-danger:hover,
.ft-panel-danger:focus-visible {
  background: color-mix(
    in srgb,
    hsl(var(--destructive, 0 84% 60%)) 14%,
    transparent
  );
}
.ft-account-head {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 6px 8px 14px;
}
.ft-account-avatar {
  width: 52px;
  height: 52px;
  flex: none;
  border-radius: 50%;
  overflow: hidden;
  display: grid;
  place-items: center;
  background: hsl(var(--muted, 220 20% 15%));
  object-fit: cover;
}
.ft-account-avatar.ft-tool-icon svg {
  width: 28px;
  height: 28px;
}
.ft-account-name {
  font-size: 14px;
  font-weight: 700;
  overflow-wrap: anywhere;
}
`;

// ---------- rail / group discovery ----------

function findSidebarGroup(): HTMLElement | null {
  const profileLink = document.querySelector<HTMLAnchorElement>(
    'a[href="https://profile-v3.intra.42.fr"]',
  );
  const fromLink = profileLink?.closest<HTMLElement>("div.flex.flex-col.w-full");
  if (fromLink) return fromLink;
  const rail = document.querySelector<HTMLElement>(RAIL_SELECTOR);
  if (!rail) return null;
  return (
    rail.querySelector<HTMLElement>("div.flex.flex-col.w-full") ??
    (rail.firstElementChild instanceof HTMLElement
      ? rail.firstElementChild
      : rail)
  );
}

function findRail(): HTMLElement | null {
  const direct = document.querySelector<HTMLElement>(RAIL_SELECTOR);
  if (direct) return direct;
  const profileLink = document.querySelector<HTMLAnchorElement>(
    'a[href="https://profile-v3.intra.42.fr"]',
  );
  const fixed = profileLink?.closest<HTMLElement>("div.fixed");
  if (fixed) return fixed;
  return (
    findSidebarGroup() ??
    document.querySelector<HTMLElement>(".main-left-navbar")
  );
}

/**
 * Where the tools strip lives: the sidebar's bottom group (the one holding
 * the "back to v2" link), inserted before that link so the strip reads as
 * part of the nav. Falls back to the sidebar column itself.
 */
function toolsMountPoint(): { parent: HTMLElement; before: Node | null } | null {
  const main = findSidebarGroup();
  const inner = main?.parentElement;
  if (!inner) return null;
  for (const child of Array.from(inner.children)) {
    if (child === main || !(child instanceof HTMLElement)) continue;
    if (child.classList.contains("flex-col")) {
      return { parent: child, before: child.firstElementChild };
    }
  }
  return { parent: inner, before: null };
}

function updateRailWidth(): void {
  const width = _rail?.getBoundingClientRect().width;
  if (width && width > 0) {
    document.documentElement.style.setProperty(
      "--ft-rail-w",
      `${Math.round(width)}px`,
    );
  }
}

function observeRail(rail: HTMLElement): void {
  updateRailWidth();
  if (typeof ResizeObserver === "undefined") return;
  _resizeObserver?.disconnect();
  _resizeObserver = new ResizeObserver(updateRailWidth);
  _resizeObserver.observe(rail);
}

// ---------- moved links ----------

function collectMovedLinks(rail: HTMLElement): void {
  const found: MovedItem[] = [];
  for (const anchor of rail.querySelectorAll<HTMLAnchorElement>("a[href]")) {
    const match = matchMovedLink(anchor.getAttribute("href") ?? "");
    if (!match) continue;
    let href = match.href;
    try {
      const resolved = new URL(anchor.getAttribute("href")!, location.href);
      if (resolved.protocol === "https:") href = resolved.href;
    } catch {
      // keep the fallback href
    }
    if (!found.some((item) => item.label === match.label)) {
      found.push({ label: match.label, href });
    }
  }
  _movedLinks = MOVED_LINKS.map(
    (link) =>
      found.find((item) => item.label === link.label) ?? {
        label: link.label,
        href: link.href,
      },
  );
}

// ---------- projects link detection & interception ----------

function isProjectsHref(anchor: HTMLAnchorElement): boolean {
  const href = anchor.getAttribute("href") ?? "";
  if (!href || href.startsWith("#")) return false;
  let url: URL;
  try {
    url = new URL(href, location.href);
  } catch {
    return false;
  }
  if (url.protocol !== "https:" && url.protocol !== "http:") return false;
  if (
    url.hostname === "projects.intra.42.fr" ||
    url.hostname.endsWith(".projects.intra.42.fr")
  ) {
    return true;
  }
  if (url.origin !== location.origin) return false;
  const path = url.pathname.replace(/\/+$/, "");
  return path === "/projects" || path === "/projects/graph";
}

function isMetaHref(anchor: HTMLAnchorElement): boolean {
  const href = anchor.getAttribute("href") ?? "";
  if (!href || href.startsWith("#")) return false;
  let url: URL;
  try {
    url = new URL(href, location.href);
  } catch {
    return false;
  }
  if (url.protocol !== "https:" && url.protocol !== "http:") return false;
  if (
    url.hostname === "meta.intra.42.fr" ||
    url.hostname.endsWith(".meta.intra.42.fr")
  ) {
    return true;
  }
  return (
    url.origin === location.origin &&
    (url.pathname === "/meta" || url.pathname.startsWith("/meta/"))
  );
}

function detectProjectsLink(rail: HTMLElement): boolean {
  return Array.from(rail.querySelectorAll<HTMLAnchorElement>("a[href]")).some(
    isProjectsHref,
  );
}

function pathAnchor(e: Event): HTMLAnchorElement | null {
  for (const node of e.composedPath()) {
    if (node instanceof HTMLAnchorElement) return node;
  }
  return null;
}

function onDocumentClickCapture(e: MouseEvent): void {
  if (e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) {
    return;
  }
  const anchor = pathAnchor(e);
  if (!anchor || !_rail || !_rail.contains(anchor)) return;
  if (
    anchor.closest(
      `#${TOOLS_ID}, #${PANEL_HOST_ID}, #ft-students-btn, #ft-clusters-btn, #hub-gear-btn, #ft-changelog-btn`,
    )
  ) {
    return;
  }
  if (isProjectsHref(anchor)) {
    e.preventDefault();
    e.stopPropagation();
    _anchorRect = anchor.getBoundingClientRect();
    activatePanel("projects");
    return;
  }
  if (isMetaHref(anchor)) {
    e.preventDefault();
    e.stopPropagation();
    _anchorRect = anchor.getBoundingClientRect();
    activatePanel("meta");
  }
}

// ---------- sidebar menu panels data ----------

function fetchPageHtml(url: string): Promise<string | null> {
  return new Promise((resolve) => {
    try {
      chrome.runtime.sendMessage(
        { type: "FT_FETCH_TEXT", url },
        (response?: { ok?: boolean; text?: string }) => {
          if (chrome.runtime.lastError) return resolve(null);
          resolve(response?.ok && response.text ? response.text : null);
        },
      );
    } catch {
      resolve(null);
    }
  });
}

async function loadProjectsMenu(): Promise<void> {
  if (_projects.status === "loading") return;
  if (
    _projectsCache &&
    Date.now() - _projectsCache.at < PROJECTS_MENU_TTL &&
    _projectsCache.menu.length > 0
  ) {
    _projects = { status: "ready", menu: _projectsCache.menu };
    return;
  }
  _projects = { status: "loading", menu: [] };
  renderPanel();
  const text = await fetchPageHtml(PROJECTS_HOME);
  const parsed = text ? parseProjectsMenu(text) : [];
  if (parsed.length > 0) {
    _projectsCache = { at: Date.now(), menu: parsed };
    _projects = { status: "ready", menu: parsed };
  } else {
    _projects = { status: "error", menu: FALLBACK_PROJECTS_MENU };
  }
  if (_active === "projects") renderPanel();
}

function ensureProjectsMenu(): void {
  if (_projects.status === "idle") void loadProjectsMenu();
}

async function loadMetaMenu(): Promise<void> {
  if (_meta.status === "loading") return;
  if (
    _metaCache &&
    Date.now() - _metaCache.at < PROJECTS_MENU_TTL &&
    _metaCache.menu.length > 0
  ) {
    _meta = { status: "ready", menu: _metaCache.menu };
    return;
  }
  _meta = { status: "loading", menu: [] };
  renderPanel();
  const text = await fetchPageHtml(META_HOME);
  const parsed = text ? parseSidebarMenu(text, META_HOME) : [];
  if (parsed.length > 0) {
    _metaCache = { at: Date.now(), menu: parsed };
    _meta = { status: "ready", menu: parsed };
  } else {
    _meta = { status: "error", menu: FALLBACK_META_MENU };
  }
  if (_active === "meta") renderPanel();
}

function ensureMetaMenu(): void {
  if (_meta.status === "idle") void loadMetaMenu();
}

// ---------- avatar ----------

const NAV_AVATAR_SELECTOR =
  'img.aspect-square.h-full.w-full[src*="cdn.intra.42.fr"], header img[src*="cdn.intra.42.fr"]';

async function loadAvatar(): Promise<void> {
  let cloudLogin = "";
  let custom = "";
  try {
    [cloudLogin, custom] = await Promise.all([
      getConfig("CLOUD_LOGIN").then((v) => (typeof v === "string" ? v : "")),
      getConfig("PROFILE_IMAGE_URL").then((v) => (typeof v === "string" ? v : "")),
    ]);
  } catch {
    // fall through with page data only
  }
  const login =
    cloudLogin.trim() ||
    document
      .querySelector<HTMLElement>("span[data-login]")
      ?.textContent?.trim() ||
    getLoginFromPage();
  const navImg = document.querySelector<HTMLImageElement>(NAV_AVATAR_SELECTOR);
  const src =
    custom.trim() ||
    navImg?.src ||
    (login
      ? `https://cdn.intra.42.fr/users/${encodeURIComponent(login)}.jpg`
      : null);
  _avatar = {
    login: login || null,
    src,
    href: login ? `/users/${encodeURIComponent(login)}` : "/",
  };
  updateAvatarControl();
  syncTopbarLogin();
  if (_active === "avatar") renderPanel();
}

function makeFallbackAvatar(): HTMLElement {
  const holder = document.createElement("span");
  holder.className = "ft-tool-icon";
  render(html`${unsafeHTML(USER_SVG)}`, holder);
  return holder;
}

function updateFriendsBadge(count: number): void {
  _friendsOnline = Math.max(0, count);
  const button = _tools?.querySelector<HTMLElement>(
    '[data-tool="friends"] .ft-tool-btn',
  );
  if (!button) return;
  let badge = button.querySelector<HTMLElement>(".ft-friend-badge");
  if (_friendsOnline > 0) {
    if (!badge) {
      badge = document.createElement("span");
      badge.className = "ft-friend-badge";
      button.appendChild(badge);
    }
    badge.textContent = String(_friendsOnline);
    badge.title = `${_friendsOnline} friend${_friendsOnline === 1 ? "" : "s"} online`;
  } else {
    badge?.remove();
  }
}

/** Anchor the friends popup's bottom edge above the sidebar Friends button. */
function syncFriendsButtonPosition(): void {
  const button = _tools?.querySelector<HTMLElement>(
    '[data-tool="friends"] .ft-tool-btn',
  );
  if (!button) return;
  const rect = button.getBoundingClientRect();
  if (!rect.height) return;
  document.documentElement.style.setProperty(
    "--ft-friends-btn-top",
    `${Math.round(rect.top)}px`,
  );
  document.documentElement.style.setProperty(
    "--ft-friends-btn-bottom",
    `${Math.round(rect.bottom)}px`,
  );
}

function updateAvatarControl(): void {
  const button = _tools?.querySelector<HTMLButtonElement>(".ft-avatar-btn");
  if (!button) return;
  const frame = document.createElement("span");
  frame.className = "ft-avatar-frame";
  if (_avatar?.src) {
    const img = document.createElement("img");
    img.className = "ft-avatar-img";
    img.alt = "";
    img.draggable = false;
    img.src = _avatar.src;
    img.addEventListener("dragstart", (e) => e.preventDefault());
    img.addEventListener("error", () => {
      img.replaceWith(makeFallbackAvatar());
    });
    frame.appendChild(img);
  } else {
    frame.appendChild(makeFallbackAvatar());
  }
  button.replaceChildren(frame);
  const label = _avatar?.login ? _avatar.login : "Profile";
  button.setAttribute("aria-label", label);
  button.title = label;
  const tooltip = button.parentElement?.querySelector<HTMLElement>(
    ".ft-tool-label",
  );
  if (tooltip) tooltip.textContent = label;
}

const TOP_AVATAR_ATTR = "data-ft-top-avatar";
let _topAvatarTrigger: HTMLElement | null = null;

/** Finds the top bar's avatar trigger (button/link wrapping the avatar image). */
function findTopBarAvatar(): HTMLElement | null {
  const img =
    document.querySelector<HTMLImageElement>(
      "header img.aspect-square.h-full.w-full",
    ) ??
    document.querySelector<HTMLImageElement>("img.aspect-square.h-full.w-full");
  if (!img) return null;
  return (
    img.closest<HTMLElement>(
      'button, a, [role="button"], [aria-haspopup], [data-radix-collection-item]',
    ) ?? img
  );
}

/**
 * Mark the native top bar avatar trigger (so CSS can park it) and keep the
 * proxy rect aligned with our sidebar avatar button. Re-applied on ticks
 * because React may recreate the trigger on navigation/render.
 */
function findBellButton(): HTMLElement | null {
  const countEl = document.querySelector<HTMLElement>(".user-action-count");
  const fromCount = countEl?.closest<HTMLElement>("button, [role='button']");
  if (fromCount) return fromCount;
  for (const title of document.querySelectorAll("svg > title")) {
    if (/bell/i.test(title.textContent ?? "")) {
      return (
        (title as SVGElement).ownerSVGElement?.closest<HTMLElement>(
          "button, [role='button']",
        ) ?? null
      );
    }
  }
  return null;
}

function syncTopSearch(): void {
  if (!IS_PROFILE_V3) return;
  const input = document.querySelector<HTMLInputElement>(
    'input[type="search"]',
  );
  if (!input) return;
  let parent = input.parentElement;
  while (parent && !parent.querySelector("svg")) {
    parent = parent.parentElement;
  }
  const svg = parent?.querySelector<SVGSVGElement>("svg");
  const holder = svg?.parentElement;
  if (!holder || holder.closest("[data-ft-bell]")) return;
  if (!holder.hasAttribute("data-ft-search-icon")) {
    holder.setAttribute("data-ft-search-icon", "1");
  }
  if (parent && !parent.hasAttribute("data-ft-search-bar")) {
    parent.setAttribute("data-ft-search-bar", "1");
  }
  const wrap = parent?.parentElement;
  if (wrap && !wrap.hasAttribute("data-ft-search-wrap")) {
    wrap.setAttribute("data-ft-search-wrap", "1");
  }
}

function syncNotificationMenu(): void {
  if (!IS_PROFILE_V3) return;
  const bell = document.querySelector<HTMLElement>("[data-ft-bell]");
  const bellId = bell?.id ?? "";
  for (const menu of Array.from(
    document.querySelectorAll<HTMLElement>(
      '[data-radix-menu-content][role="menu"]',
    ),
  )) {
    const isNotification =
      (bellId && menu.getAttribute("aria-labelledby") === bellId) ||
      !!menu.querySelector('a[href*="/notifications"]');
    if (isNotification && !menu.hasAttribute("data-ft-notif-menu")) {
      menu.setAttribute("data-ft-notif-menu", "1");
    }
  }
}

function syncTopBell(): void {
  if (!IS_PROFILE_V3) return;
  const button = findBellButton();
  if (!button) return;
  if (!button.hasAttribute("data-ft-bell")) {
    button.setAttribute("data-ft-bell", "1");
  }
  const count = button.querySelector<HTMLElement>(".user-action-count");
  if (count) {
    const value = Number((count.textContent ?? "").replace(/\D/g, ""));
    if (value > 0) {
      count.setAttribute("data-ft-count", "1");
    } else {
      count.removeAttribute("data-ft-count");
    }
  }
  syncNotificationMenu();
}

function makeTopbarLoginBadge(login: string): HTMLElement {
  const badge = document.createElement("span");
  badge.className = "ft-topbar-login";
  badge.setAttribute("role", "button");
  badge.tabIndex = 0;
  badge.addEventListener("click", () => activateAvatar(badge));
  badge.addEventListener("keydown", (e: KeyboardEvent) => {
    if (e.key === "Enter" || e.key === " ") {
      e.preventDefault();
      activateAvatar(badge);
    }
  });
  badge.textContent = login;
  badge.setAttribute("aria-label", `${login} — account menu`);
  return badge;
}

function syncTopbarLogin(): void {
  const login = _avatar?.login;
  if (!login) return;

  if (!IS_PROFILE_V3) {
    const nav = document.querySelector<HTMLElement>(".main-navbar-user-nav");
    if (!nav) return;
    let badge = nav.querySelector<HTMLElement>(".ft-topbar-login");
    if (!badge) {
      badge = makeTopbarLoginBadge(login);
      const actions = nav.querySelector<HTMLElement>(".user-actions");
      if (actions?.parentElement === nav) {
        actions.after(badge);
      } else {
        nav.appendChild(badge);
      }
    }
    if (badge.textContent !== login) {
      badge.textContent = login;
      badge.setAttribute("aria-label", `${login} — account menu`);
    }
    return;
  }

  const trigger =
    _topAvatarTrigger ?? document.querySelector<HTMLElement>("[data-ft-top-avatar]");
  const wrapper = trigger?.parentElement;
  if (!trigger || !wrapper) return;
  let badge = wrapper.querySelector<HTMLElement>(".ft-topbar-login");
  if (!badge) {
    badge = makeTopbarLoginBadge(login);
    wrapper.insertBefore(badge, trigger);
  }
  if (badge.textContent !== login) {
    badge.textContent = login;
    badge.setAttribute("aria-label", `${login} — account menu`);
  }
}

function syncTopBarAvatar(): void {
  // On classic (v2) pages the top bar keeps its own avatar.
  if (!IS_PROFILE_V3) return;
  syncTopBell();
  syncTopSearch();
  let trigger = _topAvatarTrigger;
  if (!trigger || !trigger.isConnected) {
    trigger = findTopBarAvatar();
    _topAvatarTrigger = trigger;
  }
  if (!trigger) return;
  if (!trigger.hasAttribute(TOP_AVATAR_ATTR)) {
    trigger.setAttribute(TOP_AVATAR_ATTR, "1");
  }
  const button = _tools?.querySelector<HTMLElement>(".ft-avatar-btn");
  if (!button) return;
  const rect = button.getBoundingClientRect();
  if (!rect.width || !rect.height) return;
  const root = document.documentElement.style;
  root.setProperty("--ft-avatar-left", `${Math.round(rect.left)}px`);
  root.setProperty("--ft-avatar-top", `${Math.round(rect.top)}px`);
  root.setProperty("--ft-avatar-width", `${Math.round(rect.width)}px`);
  root.setProperty("--ft-avatar-height", `${Math.round(rect.height)}px`);
  syncTopbarLogin();
}

/** Resolve the campus Slots app from `campuses/{slug}.json` (Belgium → slots.42belgium.be). */
async function loadSlotsUrl(): Promise<void> {
  if (_slotsLoaded) return;
  _slotsLoaded = true;
  try {
    _slotsUrl = await getBadgeUrl("SLOTS");
  } catch {
    _slotsUrl = null;
  }
  if (_active === "avatar") renderPanel();
}

/** The sidebar avatar opens its compact account menu (profile, settings, logout). */
function activateAvatar(from?: HTMLElement | null): void {
  syncTopBarAvatar();
  void loadSlotsUrl();
  const anchor =
    from ?? _tools?.querySelector<HTMLElement>(".ft-avatar-btn") ?? null;
  _anchorRect = anchor?.getBoundingClientRect() ?? null;
  _panelUnder = !!from;
  activatePanel("avatar");
}

/** Log out through Intra's own account menu (keeps its OIDC sign-out flow). */
function logoutIntra(): void {
  closePanel();
  const trigger = _topAvatarTrigger ?? findTopBarAvatar();
  if (!trigger) return;
  trigger.click();
  let tries = 0;
  const clickLogout = () => {
    const target = Array.from(
      document.querySelectorAll<HTMLElement>(
        ".font-bold.text-legacy-destructive, [role='menu'] [role='menuitem']",
      ),
    ).find((el) => el.textContent?.trim() === "Logout");
    if (target) {
      target.click();
      return;
    }
    if (++tries < 20) window.setTimeout(clickLogout, 50);
  };
  window.setTimeout(clickLogout, 30);
}

async function openSettings(): Promise<void> {
  closePanel();
  try {
    const [{ getActiveFeatures }, { openHubModal }] = await Promise.all([
      import("../hub/hubSettings.storage.ts"),
      import("../hub/hubSettings.ui.ts"),
    ]);
    const active = await getActiveFeatures();
    await openHubModal(active);
  } catch {
    // settings are best-effort
  }
}

// ---------- tools ----------

function renderTools(): void {
  if (!_tools) return;
  render(
    html`
      ${_friendsEnabled
        ? html`
            <div class="ft-tool" data-tool="friends">
              <button
                type="button"
                class="ft-tool-btn"
                data-ft-friends-toggle
                aria-label="Friends"
                aria-expanded="${String(_active === "friends")}"
                @click="${() => onToolClick("friends")}"
              >
                <span class="ft-tool-icon"
                  >${unsafeHTML(FRIENDS_SVG)}</span
                >
              </button>
              <span class="ft-tool-label">Friends</span>
            </div>
          `
        : ""}
      ${!_railHasProjectsLink
        ? html`
            <div class="ft-tool" data-tool="projects">
              <button
                type="button"
                class="ft-tool-btn"
                aria-label="Projects"
                aria-expanded="${String(_active === "projects")}"
                @click="${() => onToolClick("projects")}"
              >
                <span class="ft-tool-icon"
                  >${unsafeHTML(PROJECTS_SVG)}</span
                >
              </button>
              <span class="ft-tool-label">Projects</span>
            </div>
          `
        : ""}
      <div class="ft-tool" data-tool="avatar">
        <button
          type="button"
          class="ft-tool-btn ft-avatar-btn"
          aria-label="Profile"
          aria-expanded="${String(_active === "avatar")}"
          @click="${() => activateAvatar()}"
        >
          <span class="ft-avatar-frame">
            <span class="ft-tool-icon"
              >${unsafeHTML(USER_SVG)}</span
            >
          </span>
        </button>
        <span class="ft-tool-label">Profile</span>
      </div>
    `,
    _tools,
  );
  updateAvatarControl();
  updateFriendsBadge(_friendsOnline);
  syncFriendsButtonPosition();
}

/** Center the open panel vertically on the sidebar button that opened it. */
function positionPanel(): void {
  if (!_panelRoot || !_active || _active === "friends") return;
  const panel = _panelRoot.querySelector<HTMLElement>(".ft-panel");
  if (!panel) return;
  const rect =
    _anchorRect ??
    _tools?.querySelector<HTMLElement>(".ft-avatar-btn")?.getBoundingClientRect() ??
    null;
  const margin = 12;
  const height = panel.offsetHeight;
  const width = panel.offsetWidth;
  if (_panelUnder && rect) {
    const left = Math.max(
      margin,
      Math.min(rect.left, window.innerWidth - width - margin),
    );
    const top = Math.max(
      margin,
      Math.min(rect.bottom + 6, window.innerHeight - height - margin),
    );
    panel.style.left = `${Math.round(left)}px`;
    panel.style.top = `${Math.round(top)}px`;
    panel.style.bottom = "auto";
    return;
  }
  panel.style.left = "";
  const desired = rect ? rect.top + rect.height / 2 - height / 2 : margin;
  const top = Math.max(
    margin,
    Math.min(desired, window.innerHeight - height - margin),
  );
  panel.style.top = `${Math.round(top)}px`;
  panel.style.bottom = "auto";
}

function renderPanel(): void {
  if (!_panelRoot) return;
  if (!_active || _active === "friends") {
    render(html``, _panelRoot);
    return;
  }
  const panel =
    _active === "projects"
      ? projectsPanel()
      : _active === "meta"
        ? metaPanel()
        : avatarPanel();
  render(panel, _panelRoot);
  positionPanel();
}

function panelHeader(title: string) {
  return html`
    <div class="ft-panel-head">
      <span class="ft-panel-title">${title}</span>
      <button
        type="button"
        class="ft-panel-close"
        aria-label="Close"
        @click="${() => closePanel()}"
      >
        ×
      </button>
    </div>
  `;
}

function menuPanel(
  state: ProjectsState,
  options: {
    title: string;
    home: string;
    footLabel: string;
    className: string;
    error: string;
  },
) {
  let body;
  if (state.status === "loading" || state.status === "idle") {
    body = html`<p class="ft-panel-note">Loading…</p>`;
  } else {
    const groups = html`
      ${state.menu.map(
        (group) => html`
          ${group.title
            ? html`<div class="ft-section-title">${group.title}</div>`
            : ""}
          <div class="ft-link-list">
            ${group.items.map(
              (item) => html`
                <a
                  class="ft-panel-link ft-link-external"
                  href="${item.href}"
                  @click="${() => closePanel()}"
                  >${item.name}</a
                >
              `,
            )}
          </div>
        `,
      )}
    `;
    body =
      state.status === "error"
        ? html`${groups}<p class="ft-panel-note">${options.error}</p>`
        : groups;
  }
  return html`
    <div
      class="ft-panel ${options.className}"
      role="dialog"
      aria-label="${options.title}"
    >
      ${panelHeader(options.title)}
      <div class="ft-panel-body">${body}</div>
      <div class="ft-panel-foot">
        <a
          class="ft-foot-link"
          href="${options.home}"
          @click="${() => closePanel()}"
          >${options.footLabel}<span class="ft-foot-icon"
            >${unsafeHTML(EXTERNAL_LINK_SVG)}</span
          ></a
        >
      </div>
    </div>
  `;
}

function projectsPanel() {
  return menuPanel(_projects, {
    title: "Projects",
    home: PROJECTS_HOME,
    footLabel: "Open projects page",
    className: "ft-projects-menu",
    error: "Couldn’t load the projects menu.",
  });
}

function metaPanel() {
  const moved: ProjectsMenuGroup = {
    title: "Shortcuts",
    items: (_movedLinks.length
      ? _movedLinks
      : MOVED_LINKS.map((link) => ({ label: link.label, href: link.href }))
    ).map((link) => ({ name: link.label, href: link.href })),
  };
  const menu = [moved, ..._meta.menu];
  return menuPanel(
    { ..._meta, menu },
    {
      title: "Meta",
      home: META_HOME,
      footLabel: "Open Meta page",
      className: "ft-meta-menu",
      error: "Couldn’t load the Meta menu.",
    },
  );
}

function avatarPanel() {
  const login = _avatar?.login ?? null;
  const profileHref = _avatar?.href ?? "/";
  const editHref = `https://profile.intra.42.fr/users/${encodeURIComponent(
    login ?? "me",
  )}/edit`;
  const slotsHref = _slotsUrl ?? "https://profile.intra.42.fr/slots";
  return html`
    <div class="ft-panel ft-avatar-menu" role="menu" aria-label="Account">
      <div class="ft-panel-body">
        <div class="ft-link-list">
          <a
            class="ft-panel-link ft-link-external"
            role="menuitem"
            href="${slotsHref}"
            target="_blank"
            rel="noopener noreferrer"
            @click="${() => closePanel()}"
            >Manage slots</a
          >
          <a
            class="ft-panel-link"
            role="menuitem"
            href="${profileHref}"
            @click="${() => closePanel()}"
            >View my profile</a
          >
          <a
            class="ft-panel-link"
            role="menuitem"
            href="${editHref}"
            @click="${() => closePanel()}"
            >Settings</a
          >
          <div class="ft-panel-divider"></div>
          <button
            type="button"
            class="ft-panel-link"
            role="menuitem"
            @click="${() => void openSettings()}"
          >
            Better Intra settings
          </button>
          <div class="ft-panel-divider"></div>
          <button
            type="button"
            class="ft-panel-link ft-panel-danger"
            role="menuitem"
            @click="${() => logoutIntra()}"
          >
            Logout
          </button>
        </div>
      </div>
    </div>
  `;
}

// ---------- panel state ----------

function setDocumentPanel(): void {
  if (_active) {
    document.documentElement.dataset.ftPanel = _active;
  } else {
    delete document.documentElement.dataset.ftPanel;
  }
  const friendsBtn = _tools?.querySelector<HTMLElement>(
    '[data-tool="friends"] .ft-tool-btn',
  );
  if (friendsBtn) {
    friendsBtn.setAttribute("aria-expanded", String(_active === "friends"));
  }
  for (const name of ["projects", "meta", "avatar"] as const) {
    _tools
      ?.querySelector<HTMLElement>(`[data-tool="${name}"] .ft-tool-btn`)
      ?.setAttribute("aria-expanded", String(_active === name));
  }
}

function ensurePanelHost(): void {
  if (_panelHost?.isConnected) return;
  _panelHost = document.createElement("div");
  _panelHost.id = PANEL_HOST_ID;
  _panelShadow = _panelHost.attachShadow({ mode: "open" });
  const style = document.createElement("style");
  style.textContent = PANEL_CSS;
  _panelRoot = document.createElement("div");
  _panelRoot.className = "ft-panel-root";
  _panelShadow.append(style, _panelRoot);
  document.body.appendChild(_panelHost);
  renderPanel();
}

function renderPanelForActive(): void {
  if (_active === "projects") ensureProjectsMenu();
  if (_active === "meta") ensureMetaMenu();
  if (_active === "avatar" && !_avatar) void loadAvatar();
  setDocumentPanel();
  renderPanel();
}

function closePanel(): void {
  const current = _active;
  if (!current) return;
  _active = null;
  setDocumentPanel();
  renderPanel();
  if (current === "friends") setFriendsPanelOpen(false);
}

function activatePanel(name: PanelName): void {
  if (_active === name) {
    closePanel();
    return;
  }
  const wasFriends = _active === "friends";
  if (wasFriends) {
    _active = null;
    setFriendsPanelOpen(false);
  }
  if (name === "friends") {
    if (_active && _active !== "friends") {
      _active = null;
      setDocumentPanel();
      renderPanel();
    }
    void openFriendsPanel();
    return;
  }
  _active = name;
  renderPanelForActive();
}

async function openFriendsPanel(): Promise<void> {
  if (!_friendsEnabled) return;
  if (!isFriendsWidgetMounted()) {
    setFriendsWidgetRailMode(true);
    await injectFriendsWidget();
  }
  setFriendsPanelOpen(true);
}

function onToolClick(name: PanelName): void {
  activatePanel(name);
}

function onFriendsOpenEvent(e: Event): void {
  const open = Boolean((e as CustomEvent).detail);
  if (open) {
    syncFriendsButtonPosition();
    if (_active !== "friends") {
      _active = "friends";
      setDocumentPanel();
      renderPanel();
    }
  } else if (_active === "friends") {
    _active = null;
    setDocumentPanel();
    renderPanel();
  }
}

function onPointerDownCapture(e: Event): void {
  if (!_active) return;
  const path = e.composedPath();
  if (_tools && path.includes(_tools)) return;
  if (_panelHost && path.includes(_panelHost)) return;
  const tourHost = document.getElementById("profile-v2-tour-host");
  if (tourHost && path.includes(tourHost)) return;
  if (
    path.some(
      (node) =>
        node instanceof Element && node.matches(".ft-topbar-login"),
    )
  ) {
    return;
  }
  if (_active === "friends") {
    const host = document.getElementById(FRIENDS_HOST_ID);
    if (host && path.includes(host)) return;
  }
  if (_rail) {
    const anchor = pathAnchor(e);
    if (
      anchor &&
      _rail.contains(anchor) &&
      (isProjectsHref(anchor) || isMetaHref(anchor))
    ) {
      return;
    }
  }
  closePanel();
}

function onKeyDownCapture(e: KeyboardEvent): void {
  if (e.key !== "Escape" || !_active) return;
  closePanel();
}

// ---------- mount / lifecycle ----------

function ensureMounted(): void {
  const rail = findRail();
  if (!rail) return;
  if (_rail !== rail) {
    _rail = rail;
    observeRail(rail);
  }
  ensurePanelHost();

  if (!_tools || !_tools.isConnected) {
    _tools = document.createElement("div");
    _tools.id = TOOLS_ID;
    _tools.setAttribute("role", "navigation");
    _tools.setAttribute("aria-label", "Better Intra tools");
  }
  const mount = toolsMountPoint();
  if (mount) {
    const { parent, before } = mount;
    if (
      _tools.parentElement !== parent ||
      _tools.nextElementSibling !== before
    ) {
      parent.insertBefore(
        _tools,
        before && before.parentElement === parent ? before : null,
      );
    }
  } else if (!_tools.isConnected && rail.isConnected) {
    rail.appendChild(_tools);
  }

  collectMovedLinks(rail);
  const hasProjects = detectProjectsLink(rail);
  if (hasProjects !== _railHasProjectsLink || !_tools.firstElementChild) {
    _railHasProjectsLink = hasProjects;
    renderTools();
  }
  setDocumentPanel();
  syncTopBarAvatar();
}

function tick(): void {
  if (location.href !== _lastHref) {
    _lastHref = location.href;
    if (_active) closePanel();
  }
  if (!_tools || !_tools.isConnected || !_rail || !_rail.isConnected) {
    if (!_tools?.isConnected) _tools = null;
    ensureMounted();
  } else {
    syncTopBarAvatar();
    if (!IS_PROFILE_V3) syncTopbarLogin();
    syncFriendsButtonPosition();
    if (_active && _active !== "friends") positionPanel();
  }
}

// ---------- sidebar CSS debug ----------

const DEBUG_HOST_ID = "ft-sidebar-debug-host";
const DEBUG_ANCHOR_PROPS = [
  "display",
  "opacity",
  "color",
  "background-color",
  "stroke",
  "fill",
  "width",
  "height",
  "padding-top",
  "padding-bottom",
  "margin-top",
  "margin-bottom",
  "font-size",
  "transition",
];
const DEBUG_ICON_PROPS = [
  "display",
  "opacity",
  "color",
  "background-color",
  "stroke",
  "stroke-width",
  "stroke-linecap",
  "stroke-linejoin",
  "fill",
  "width",
  "height",
  "mask-image",
  "mask-size",
  "content",
];
const HUB_BUTTON_IDS = new Set([
  "ft-students-btn",
  "ft-clusters-btn",
  "hub-gear-btn",
  "ft-changelog-btn",
]);

interface DebugEntry {
  label: string;
  kind: "native" | "new";
  visible: boolean;
  anchor: Record<string, string>;
  icon: Record<string, string>;
  iconElement?: string;
}

let _debugHost: HTMLElement | null = null;
let _debugShadow: ShadowRoot | null = null;
let _debugBaseline = "";
let _lastNotifDebug: Record<string, unknown> | null = null;

function debugSnap(el: Element, props: string[]): Record<string, string> {
  const cs = getComputedStyle(el);
  const out: Record<string, string> = {};
  for (const prop of props) out[prop] = cs.getPropertyValue(prop);
  return out;
}

function debugIconSnap(el: HTMLElement): {
  snap: Record<string, string>;
  element: string;
} {
  const before = getComputedStyle(el, "::before");
  const content = before.getPropertyValue("content");
  const pseudo =
    content !== "" && content !== "none" && content !== "normal";
  const svg = el.querySelector("svg");
  const img = el.querySelector("img");
  let source: CSSStyleDeclaration | null = null;
  let via = "none";
  let element = "none";
  if (pseudo) {
    source = before;
    via = "::before";
    element = "::before";
  } else if (svg) {
    source = getComputedStyle(svg);
    via = "svg";
    element = svg.tagName.toLowerCase();
  } else if (img) {
    source = getComputedStyle(img);
    via = "img";
    element = "img";
  }
  const out: Record<string, string> = { via };
  if (source) {
    for (const prop of DEBUG_ICON_PROPS) {
      out[prop] = source.getPropertyValue(prop);
    }
  }
  return { snap: out, element };
}

function debugLabel(el: HTMLElement): string {
  const href = el.getAttribute("href") ?? "";
  if (href && href !== "#") {
    try {
      const url = new URL(href, location.href);
      return `${url.hostname}${url.pathname === "/" ? "" : url.pathname}`;
    } catch {
      // fall through
    }
  }
  return (
    el.id ||
    el.closest<HTMLElement>(".ft-tool")?.dataset.tool ||
    el.getAttribute("aria-label") ||
    el.textContent?.trim().slice(0, 30) ||
    "?"
  );
}

function collectDebugEntries(): DebugEntry[] {
  const rail = _rail ?? findRail();
  if (!rail) return [];
  const nodes = new Set<HTMLElement>();
  if (IS_PROFILE_V3) {
    rail
      .querySelectorAll<HTMLElement>("a.py-5")
      .forEach((el) => nodes.add(el));
  } else {
    rail
      .querySelectorAll<HTMLElement>("li > a, div._ > a")
      .forEach((el) => nodes.add(el));
  }
  for (const id of HUB_BUTTON_IDS) {
    const el = document.getElementById(id);
    if (el && rail.contains(el)) nodes.add(el);
  }
  const entries: DebugEntry[] = [];
  for (const el of nodes) {
    const anchor = debugSnap(el, DEBUG_ANCHOR_PROPS);
    const { snap: icon, element: iconElement } = debugIconSnap(el);
    const isNew = HUB_BUTTON_IDS.has(el.id);
    entries.push({
      label: isNew ? `NEW hub:${debugLabel(el)}` : debugLabel(el),
      kind: isNew ? "new" : "native",
      visible: anchor.display !== "none" && el.getClientRects().length > 0,
      anchor,
      icon,
      iconElement,
    });
  }
  for (const btn of Array.from(
    document.querySelectorAll<HTMLElement>(`#${TOOLS_ID} .ft-tool-btn`),
  )) {
    const anchor = debugSnap(btn, DEBUG_ANCHOR_PROPS);
    const { snap: icon, element: iconElement } = debugIconSnap(btn);
    entries.push({
      label: `NEW tool:${debugLabel(btn)}`,
      kind: "new",
      visible: anchor.display !== "none" && btn.getClientRects().length > 0,
      anchor,
      icon,
      iconElement,
    });
  }
  return entries;
}

function debugDiffs(
  native: Record<string, string>,
  current: Record<string, string>,
): { key: string; native: string; current: string }[] {
  const keys = new Set([...Object.keys(native), ...Object.keys(current)]);
  const diffs: { key: string; native: string; current: string }[] = [];
  for (const key of keys) {
    const a = native[key] ?? "—";
    const b = current[key] ?? "—";
    if (a !== b) diffs.push({ key, native: a, current: b });
  }
  return diffs;
}

function debugShort(value: string): string {
  return value.length > 90 ? `${value.slice(0, 87)}…` : value;
}

function debugNotificationMenu(): Record<string, unknown> | null {
  const menu = document.querySelector<HTMLElement>("[data-ft-notif-menu]");
  if (!menu) return null;
  const rect = menu.getBoundingClientRect();
  const cs = getComputedStyle(menu);
  const wrapper = menu.closest<HTMLElement>(
    "[data-radix-popper-content-wrapper]",
  );
  const wrect = wrapper?.getBoundingClientRect();
  const wcs = wrapper ? getComputedStyle(wrapper) : null;
  const points: Record<string, { x: number; y: number }> = {
    left: { x: rect.left + 1, y: rect.top + rect.height / 2 },
    right: { x: rect.right - 1, y: rect.top + rect.height / 2 },
    top: { x: rect.left + rect.width / 2, y: rect.top + 1 },
    bottom: { x: rect.left + rect.width / 2, y: rect.bottom - 1 },
    topLeft: { x: rect.left + 4, y: rect.top + 4 },
    topRight: { x: rect.right - 4, y: rect.top + 4 },
    bottomLeft: { x: rect.left + 4, y: rect.bottom - 4 },
    bottomRight: { x: rect.right - 4, y: rect.bottom - 4 },
  };
  const sides: Record<string, unknown> = {};
  for (const [name, point] of Object.entries(points)) {
    const el = document.elementFromPoint(point.x, point.y);
    sides[name] = {
      x: Math.round(point.x),
      y: Math.round(point.y),
      element: el
        ? `${el.tagName.toLowerCase()}${el.id ? "#" + el.id : ""}.${String(
            (el as HTMLElement).className ?? "",
          ).slice(0, 120)}`
        : null,
      insideMenu: !!el && (el === menu || menu.contains(el)),
    };
  }
  const styles: Record<string, string> = {};
  for (const prop of [
    "position",
    "width",
    "height",
    "padding",
    "box-sizing",
    "border-top",
    "border-right",
    "border-bottom",
    "border-left",
    "border-radius",
    "overflow",
    "overflow-x",
    "overflow-y",
    "background-color",
    "box-shadow",
    "transform",
    "clip-path",
    "outline",
    "z-index",
  ]) {
    styles[prop] = cs.getPropertyValue(prop);
  }
  const wrapperInfo = wrapper
    ? {
        rect: wrect
          ? {
              left: wrect.left,
              top: wrect.top,
              right: wrect.right,
              bottom: wrect.bottom,
              width: wrect.width,
              height: wrect.height,
            }
          : null,
        styles: wcs
          ? {
              position: wcs.position,
              transform: wcs.transform,
              padding: wcs.padding,
              overflow: wcs.overflow,
              width: wcs.width,
              height: wcs.height,
              minWidth: wcs.minWidth,
              boxSizing: wcs.boxSizing,
              zIndex: wcs.zIndex,
              background: wcs.backgroundColor,
            }
          : null,
      }
    : null;
  const ancestors: Record<string, unknown>[] = [];
  let parent = menu.parentElement;
  let depth = 0;
  while (parent && depth < 8) {
    const pcs = getComputedStyle(parent);
    const pr = parent.getBoundingClientRect();
    ancestors.push({
      tag: parent.tagName.toLowerCase(),
      class: String(parent.className ?? "").slice(0, 200),
      rect: {
        left: pr.left,
        top: pr.top,
        right: pr.right,
        bottom: pr.bottom,
        width: pr.width,
        height: pr.height,
      },
      position: pcs.position,
      overflow: pcs.overflow,
      overflowX: pcs.overflowX,
      overflowY: pcs.overflowY,
      transform: pcs.transform,
      clipPath: pcs.clipPath,
      zIndex: pcs.zIndex,
      border: pcs.border,
      borderRadius: pcs.borderRadius,
    });
    parent = parent.parentElement;
    depth++;
  }
  const scroll = menu.querySelector<HTMLElement>(
    "[data-radix-scroll-area-viewport]",
  );
  const scrollRect = scroll?.getBoundingClientRect();
  return {
    viewport: { width: window.innerWidth, height: window.innerHeight },
    rect: {
      left: rect.left,
      top: rect.top,
      right: rect.right,
      bottom: rect.bottom,
      width: rect.width,
      height: rect.height,
    },
    outsideViewport: {
      left: rect.left < 0,
      right: rect.right > window.innerWidth,
      top: rect.top < 0,
      bottom: rect.bottom > window.innerHeight,
    },
    styles,
    sides,
    wrapper: wrapperInfo,
    scrollArea: scrollRect
      ? {
          left: scrollRect.left,
          top: scrollRect.top,
          right: scrollRect.right,
          bottom: scrollRect.bottom,
          width: scrollRect.width,
          height: scrollRect.height,
        }
      : null,
    ancestors,
  };
}

function copyDebugReport(): void {
  const entries = collectDebugEntries();
  const natives = entries.filter((e) => e.kind === "native" && e.visible);
  const baseline =
    natives.find((e) => e.label === _debugBaseline) ?? natives[0] ?? null;
  const report = {
    url: location.href,
    isV3: IS_PROFILE_V3,
    notificationMenu: debugNotificationMenu() ?? _lastNotifDebug,
    baseline: baseline
      ? { label: baseline.label, anchor: baseline.anchor, icon: baseline.icon }
      : null,
    entries: entries.map((entry) => ({
      label: entry.label,
      kind: entry.kind,
      visible: entry.visible,
      anchor: entry.anchor,
      icon: entry.icon,
      anchorDiff:
        baseline && entry.kind === "new"
          ? debugDiffs(baseline.anchor, entry.anchor)
          : undefined,
      iconDiff:
        baseline && entry.kind === "new"
          ? debugDiffs(baseline.icon, entry.icon)
          : undefined,
    })),
  };
  try {
    void navigator.clipboard?.writeText(JSON.stringify(report, null, 2));
  } catch {
    // clipboard is best-effort
  }
}

function renderDebugPanel(): void {
  const shadow = _debugShadow;
  if (!shadow) return;
  const entries = collectDebugEntries();
  const natives = entries.filter((e) => e.kind === "native" && e.visible);
  const baseline =
    natives.find((e) => e.label === _debugBaseline) ?? natives[0] ?? null;
  if (baseline) _debugBaseline = baseline.label;
  const news = entries.filter((e) => e.kind === "new");
  const liveNotif = debugNotificationMenu();
  if (liveNotif) _lastNotifDebug = liveNotif;
  const notif = liveNotif ?? _lastNotifDebug;

  render(
    html`
      <style>
        :host {
          all: initial;
        }
        .dbg {
          position: fixed;
          top: 12px;
          left: 12px;
          z-index: 99999;
          width: min(600px, calc(100vw - 24px));
          max-height: calc(100vh - 24px);
          overflow: auto;
          box-sizing: border-box;
          padding: 12px 14px;
          border-radius: 12px;
          border: 1px solid rgba(255, 255, 255, 0.16);
          background: rgba(17, 24, 39, 0.97);
          color: #e5e7eb;
          box-shadow: 0 24px 60px rgba(0, 0, 0, 0.5);
          font: 12px/1.45 ui-monospace, SFMono-Regular, Menlo, monospace;
        }
        .head {
          display: flex;
          align-items: center;
          gap: 8px;
          flex-wrap: wrap;
          margin-bottom: 10px;
        }
        .title {
          font-weight: 700;
          font-size: 13px;
          margin-right: auto;
        }
        select,
        button {
          font: inherit;
          color: inherit;
          background: #1f2937;
          border: 1px solid rgba(255, 255, 255, 0.18);
          border-radius: 6px;
          padding: 3px 7px;
          cursor: pointer;
        }
        h4 {
          margin: 10px 0 4px;
          font-size: 12px;
          color: #93c5fd;
        }
        .card {
          border: 1px solid rgba(255, 255, 255, 0.12);
          border-radius: 8px;
          padding: 8px 10px;
          margin-bottom: 8px;
          background: rgba(255, 255, 255, 0.03);
        }
        .card-title {
          font-weight: 700;
          margin-bottom: 4px;
          color: #f9fafb;
        }
        .diff-title {
          margin: 6px 0 2px;
          color: #fbbf24;
        }
        table {
          border-collapse: collapse;
          width: 100%;
          table-layout: fixed;
        }
        td {
          vertical-align: top;
          padding: 1px 4px 1px 0;
          word-break: break-word;
        }
        td:first-child {
          width: 128px;
          color: #9ca3af;
        }
        .diff td {
          color: #fca5a5;
        }
        .muted {
          color: #9ca3af;
          margin: 0 0 6px;
        }
        .ok {
          color: #86efac;
        }
        details summary {
          cursor: pointer;
          color: #93c5fd;
          margin: 4px 0;
        }
      </style>
      <div class="dbg">
        <div class="head">
          <span class="title"
            >Better Intra · sidebar CSS debug (${IS_PROFILE_V3
              ? "v3"
              : "v2"})</span
          >
          <select
            aria-label="Native baseline"
            @change="${(e: Event) => {
              _debugBaseline = (e.target as HTMLSelectElement).value;
              renderDebugPanel();
            }}"
          >
            ${natives.map(
              (entry) => html`
                <option
                  value="${entry.label}"
                  ?selected="${entry.label === baseline?.label}"
                >
                  ${entry.label}
                </option>
              `,
            )}
          </select>
          <button type="button" @click="${() => copyDebugReport()}">
            Copy JSON
          </button>
          <button
            type="button"
            @click="${() => {
              closeSidebarDebug();
            }}"
          >
            Close
          </button>
        </div>

        ${notif
          ? html`
              <h4>Notification panel debug</h4>
              <div class="card">
                <div class="card-title">
                  rect / viewport / sides / styles
                </div>
                <pre
                  style="margin:0;white-space:pre-wrap;word-break:break-word;max-height:260px;overflow:auto;font-size:11px;line-height:1.35"
                >
${JSON.stringify(notif, null, 2)}</pre
                >
              </div>
            `
          : ""}

        ${baseline
          ? html`
              <h4>Native baseline: ${baseline.label}</h4>
              <div class="card">
                <div class="card-title">anchor</div>
                <table>
                  ${Object.entries(baseline.anchor).map(
                    ([key, value]) => html`
                      <tr>
                        <td>${key}</td>
                        <td title="${value}">${debugShort(value)}</td>
                      </tr>
                    `,
                  )}
                </table>
                <div class="card-title" style="margin-top:6px">icon</div>
                <table>
                  ${Object.entries(baseline.icon).map(
                    ([key, value]) => html`
                      <tr>
                        <td>${key}</td>
                        <td title="${value}">${debugShort(value)}</td>
                      </tr>
                    `,
                  )}
                </table>
              </div>
            `
          : html`<p class="muted">No visible native button found.</p>`}

        <h4>New buttons vs native baseline</h4>
        ${news.map((entry) => {
          const anchorDiffs = baseline
            ? debugDiffs(baseline.anchor, entry.anchor)
            : [];
          const iconDiffs = baseline
            ? debugDiffs(baseline.icon, entry.icon)
            : [];
          return html`
            <div class="card">
              <div class="card-title">${entry.label}</div>
              ${anchorDiffs.length === 0
                ? html`<p class="muted ok">anchor: identical</p>`
                : html`
                    <div class="diff-title">
                      anchor differences (${anchorDiffs.length})
                    </div>
                    <table>
                      ${anchorDiffs.map(
                        (diff) => html`
                          <tr class="diff">
                            <td>${diff.key}</td>
                            <td>
                              native: ${debugShort(diff.native)}<br />
                              now: ${debugShort(diff.current)}
                            </td>
                          </tr>
                        `,
                      )}
                    </table>
                  `}
              ${iconDiffs.length === 0
                ? html`<p class="muted ok">icon: identical</p>`
                : html`
                    <div class="diff-title">
                      icon differences (${iconDiffs.length})
                    </div>
                    <table>
                      ${iconDiffs.map(
                        (diff) => html`
                          <tr class="diff">
                            <td>${diff.key}</td>
                            <td>
                              native: ${debugShort(diff.native)}<br />
                              now: ${debugShort(diff.current)}
                            </td>
                          </tr>
                        `,
                      )}
                    </table>
                  `}
              <details>
                <summary>Full computed values</summary>
                <table>
                  ${Object.entries(entry.anchor).map(
                    ([key, value]) => html`
                      <tr>
                        <td>a.${key}</td>
                        <td title="${value}">${debugShort(value)}</td>
                      </tr>
                    `,
                  )}
                  ${Object.entries(entry.icon).map(
                    ([key, value]) => html`
                      <tr>
                        <td>i.${key}</td>
                        <td title="${value}">${debugShort(value)}</td>
                      </tr>
                    `,
                  )}
                </table>
              </details>
            </div>
          `;
        })}

        <h4>All native buttons</h4>
        ${entries
          .filter((e) => e.kind === "native")
          .map(
            (entry) => html`
              <details class="card">
                <summary>
                  ${entry.label}${entry.visible ? "" : " (hidden)"}
                </summary>
                <table>
                  ${Object.entries(entry.anchor).map(
                    ([key, value]) => html`
                      <tr>
                        <td>a.${key}</td>
                        <td title="${value}">${debugShort(value)}</td>
                      </tr>
                    `,
                  )}
                  ${Object.entries(entry.icon).map(
                    ([key, value]) => html`
                      <tr>
                        <td>i.${key}</td>
                        <td title="${value}">${debugShort(value)}</td>
                      </tr>
                    `,
                  )}
                </table>
              </details>
            `,
          )}
      </div>
    `,
    shadow,
  );
}

function openSidebarDebug(): void {
  if (!_debugHost) {
    _debugHost = document.createElement("div");
    _debugHost.id = DEBUG_HOST_ID;
    _debugShadow = _debugHost.attachShadow({ mode: "open" });
    document.body.appendChild(_debugHost);
  }
  renderDebugPanel();
}

function closeSidebarDebug(): void {
  _debugHost?.remove();
  _debugHost = null;
  _debugShadow = null;
}

function toggleSidebarDebug(): void {
  if (_debugHost) closeSidebarDebug();
  else openSidebarDebug();
}

export function initV3Sidebar(): void {
  if (_started || !document.documentElement) return;
  _started = true;
  injectStyle();
  document.documentElement.classList.add("ft-v3-sidebar", "ft-v3-declutter");

  document.addEventListener("click", onDocumentClickCapture, true);
  document.addEventListener("pointerdown", onPointerDownCapture, true);
  document.addEventListener("keydown", onKeyDownCapture, true);
  document.addEventListener("ft-friends-open", onFriendsOpenEvent);
  document.addEventListener("ft-friends-count", (e) => {
    const count = Number((e as CustomEvent).detail) || 0;
    updateFriendsBadge(count);
  });

  // Friends: available from every v3 page in rail mode; the FAB is hidden.
  void getConfig("SHOW_FRIENDS_WIDGET").then((enabled) => {
    _friendsEnabled = Boolean(enabled);
    if (_friendsEnabled) {
      setFriendsWidgetRailMode(true);
      void injectFriendsWidget();
    }
    if (_tools) renderTools();
  });
  chrome.storage.onChanged?.addListener((changes, area) => {
    if (area !== "local" || !changes.SHOW_FRIENDS_WIDGET) return;
    _friendsEnabled = Boolean(changes.SHOW_FRIENDS_WIDGET.newValue);
    if (_friendsEnabled) {
      setFriendsWidgetRailMode(true);
      void injectFriendsWidget();
    } else if (_active === "friends") {
      closePanel();
    }
    if (_tools) renderTools();
  });

  // Sidebar CSS debug: Alt+Shift+D, #ft-sidebar-debug, or a custom event.
  window.addEventListener(
    "keydown",
    (e) => {
      if (
        e.altKey &&
        e.shiftKey &&
        !e.ctrlKey &&
        !e.metaKey &&
        e.code === "KeyD"
      ) {
        e.preventDefault();
        toggleSidebarDebug();
      }
    },
    true,
  );
  document.addEventListener("ft-sidebar-debug", () => toggleSidebarDebug());
  window.addEventListener("hashchange", () => {
    if (location.hash === "#ft-sidebar-debug") openSidebarDebug();
  });

  if (document.body) {
    const notifObserver = new MutationObserver((mutations) => {
      for (const mutation of mutations) {
        for (const node of Array.from(mutation.addedNodes)) {
          if (
            node instanceof Element &&
            (node.matches("[data-radix-menu-content]") ||
              node.querySelector("[data-radix-menu-content]"))
          ) {
            syncNotificationMenu();
            return;
          }
        }
      }
    });
    notifObserver.observe(document.body, { childList: true, subtree: true });
  }

  // Initial mount + light poll for SPA remounts and route changes.
  ensureMounted();
  void loadAvatar();
  if (location.hash === "#ft-sidebar-debug") openSidebarDebug();
  window.setInterval(tick, 500);
  window.addEventListener("pagehide", () => {
    _resizeObserver?.disconnect();
  });
}
