/**
 * profile.intra.42.fr v2 -> notifications page (`/notifications`): restyle the
 * raw Bootstrap notification list as cards matching the rest of the extension.
 * Gated behind the projects_restyle beta flag.
 */

import { IS_PROFILE_V2 } from "../../hosts.ts";

const STYLE_ID = "ft-v2-notifications-styles";

const isNotificationsPage = (): boolean =>
  IS_PROFILE_V2 && /^\/notifications\/?$/.test(location.pathname);

const CSS = `
.container-inner-item h2.main-title:has(#notification-badge) {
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
#notification-badge {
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
.container-inner-item h2.main-title:has(#notification-badge) .pull-right {
  float: none !important;
  margin-left: auto !important;
  display: flex !important;
  align-items: center !important;
}
.container-inner-item h2.main-title:has(#notification-badge) .notification-btn,
#read-notification-form {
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
.container-inner-item h2.main-title:has(#notification-badge) .notification-btn:hover,
#read-notification-form:hover {
  background: color-mix(
    in srgb,
    var(--theme-color, #00babc) 12%,
    transparent
  ) !important;
  border-color: var(--theme-color, #00babc) !important;
  color: var(--theme-color, #00babc) !important;
}
ul#notification-list {
  list-style: none !important;
  margin: 0 !important;
  padding: 0 !important;
  display: flex !important;
  flex-direction: column !important;
  gap: 8px !important;
}
/* Pagination: same centered chip row as the projects pages. */
ul#notification-list > ul.pagination,
#notification-list ul.pagination {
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
#notification-list .pagination li {
  display: inline-flex !important;
  flex: 0 0 auto !important;
  min-width: 2rem !important;
  list-style: none !important;
  margin: 0 !important;
  padding: 0 !important;
}
#notification-list .pagination li a,
#notification-list .pagination li span {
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
#notification-list .pagination li a:hover,
#notification-list .pagination li span:hover {
  background: color-mix(in srgb, CanvasText 10%, transparent) !important;
}
#notification-list .pagination li.active a,
#notification-list .pagination li.active span {
  border-color: transparent !important;
  background: var(--theme-color, #00babc) !important;
  color: #fff !important;
}
#notification-list .pagination li.disabled a,
#notification-list .pagination li.disabled span,
#notification-list .pagination li.gap a {
  opacity: 0.4 !important;
  pointer-events: none !important;
}
a.notification-link {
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
a.notification-link:hover {
  background: color-mix(in srgb, CanvasText 7%, transparent) !important;
  border-color: color-mix(
    in srgb,
    var(--theme-color, #00babc) 35%,
    transparent
  ) !important;
}
#notification-list .notification-item {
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
#notification-list .notification-item--body {
  flex: 1 !important;
  min-width: 0 !important;
  font-size: 13px !important;
  font-weight: 400 !important;
  line-height: 1.4 !important;
  color: CanvasText !important;
}
#notification-list .notification-item--header {
  margin: 0 0 3px !important;
}
#notification-list .notification--title {
  margin: 0 !important;
  font-size: 11px !important;
  font-weight: 700 !important;
  letter-spacing: 0.04em !important;
  text-transform: uppercase !important;
  line-height: 1.3 !important;
  color: var(--theme-color, #00babc) !important;
}
#notification-list .notification-item--footer {
  flex: none !important;
}
#notification-list .notification-item--footer .small,
#notification-list .notification-item--footer span {
  font-size: 11px !important;
  font-weight: 500 !important;
  color: color-mix(in srgb, CanvasText 55%, transparent) !important;
  white-space: nowrap !important;
  font-variant-numeric: tabular-nums;
}
`;

export function initNotificationsPageStyles(): boolean {
  if (!isNotificationsPage()) return false;
  if (!document.getElementById(STYLE_ID)) {
    const style = document.createElement("style");
    style.id = STYLE_ID;
    style.textContent = CSS;
    (document.head ?? document.documentElement).appendChild(style);
  }
  return true;
}
