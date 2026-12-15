/**
 * profile.intra.42.fr v2 → achievements page (`/users/:login/achievements`):
 * give the raw Bootstrap grid, filters and achievement cards the same card
 * language as the restyled project pages.
 */

import { IS_INTRA } from "../../hosts.ts";
import TROPHY_SVG from "../../assets/svg/trophy.svg?raw";

const STYLE_ID = "ft-v2-achievements-styles";
const TROPHY_CLASS = "ft-ach-trophy";

const isAchievementsPage = (): boolean =>
  IS_INTRA && /^\/users\/[^/]+\/achievements\/?$/.test(location.pathname);

const CSS = `
/* Page rhythm. */
.container-item.row.achievements-container {
  width: 100%;
  max-width: 1180px;
  margin: 0 auto !important;
  padding: 8px 16px 36px !important;
}
.container-item.row.achievements-container::before,
.container-item.row.achievements-container::after {
  display: none !important;
}
.container-item.achievements-container .main-title {
  margin: 0 0 14px !important;
  color: CanvasText !important;
  font-size: 1.5rem;
  font-weight: 700;
  line-height: 1.25;
  letter-spacing: -0.01em;
  text-align: left !important;
}

/* Tooltips rendered on the achievements page stay above the cards. */
body:has(.achievements-container) .tooltip {
  z-index: 2147483000 !important;
}

/* Overall progress: a compact summary card. */
.container-item.achievements-container .achievement-progress-item {
  display: flex;
  align-items: center;
  gap: 14px;
  margin: 0 0 14px;
  padding: 12px 14px;
  border: 1px solid color-mix(in srgb, CanvasText 14%, transparent);
  border-radius: 14px;
  background: color-mix(in srgb, Canvas 94%, CanvasText 6%);
}
.container-item.achievements-container
  .achievement-progress-item
  .progress-container {
  float: none !important;
  flex: 1 1 auto;
  width: auto !important;
  min-width: 0;
  padding: 0 !important;
  margin: 0;
}
.container-item.achievements-container
  .achievement-progress-item
  .progress-container
  .progress {
  height: 0.55rem;
  margin: 0;
  border: 0;
  border-radius: 999px;
  overflow: hidden;
  background: color-mix(in srgb, CanvasText 10%, transparent) !important;
  box-shadow: inset 0 0 0 1px
    color-mix(in srgb, CanvasText 8%, transparent) !important;
}
.container-item.achievements-container
  .achievement-progress-item
  .progress-container
  .progress-bar {
  border-radius: 999px;
  background: var(--theme-color, #00babc) !important;
  box-shadow: none !important;
}
.container-item.achievements-container .achievement-progress-item .progress-info {
  flex: none;
  color: CanvasText;
  font-size: 0.82rem;
  font-weight: 700;
  line-height: 1.4;
  font-variant-numeric: tabular-nums;
  white-space: nowrap;
  opacity: 0.8;
}

/* Kind filters: icon chips. */
.achievements-container .achievements-nav--container {
  margin: 0 0 12px !important;
}
.achievements-container .achievements-nav {
  float: none !important;
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 8px;
  width: 100% !important;
  margin: 0;
  padding: 0 !important;
}
.achievements-container .achievements-nav > .achievements-nav-item {
  position: relative;
  display: inline-flex;
  flex: none;
  margin: 0;
  padding: 0;
}
.achievements-container
  .achievements-nav
  > .achievements-nav-item
  > input.filter-trigger,
.achievements-container .achievements-nav--filters input.filter-trigger {
  position: absolute;
  width: 1px;
  height: 1px;
  margin: 0;
  padding: 0;
  border: 0;
  opacity: 0;
  pointer-events: none;
}
.achievements-container .achievements-nav > .achievements-nav-item > label {
  display: inline-flex;
  align-items: center;
  gap: 7px;
  margin: 0;
  padding: 5px 11px 5px 6px;
  border: 1px solid color-mix(in srgb, CanvasText 14%, transparent);
  border-radius: 10px;
  background: color-mix(in srgb, Canvas 94%, CanvasText 6%);
  color: CanvasText;
  font-size: 0.8rem;
  font-weight: 600;
  line-height: 1.3;
  cursor: pointer;
  user-select: none;
  transition: background 120ms ease, border-color 120ms ease, color 120ms ease;
}
.achievements-container
  .achievements-nav
  > .achievements-nav-item
  > label:hover {
  background: color-mix(in srgb, Canvas 90%, CanvasText 10%);
}
.achievements-container
  .achievements-nav
  > .achievements-nav-item
  > label
  > span {
  display: none !important;
}
.achievements-container
  .achievements-nav
  > .achievements-nav-item
  > label
  > img {
  display: block;
  flex: none;
  width: 1.6rem;
  height: 1.6rem;
  border-radius: 6px;
  background: color-mix(in srgb, CanvasText 5%, transparent);
  object-fit: contain;
}
.achievements-container
  .achievements-nav
  > .achievements-nav-item
  > label
  > p {
  margin: 0 !important;
  color: inherit !important;
  font: inherit;
  line-height: inherit;
}
.achievements-container
  .achievements-nav
  > .achievements-nav-item
  > input.filter-trigger:checked
  + label,
.achievements-container
  .achievements-nav
  > .achievements-nav-item
  > input.filter-trigger.active
  + label {
  border-color: color-mix(
    in srgb,
    var(--theme-color, #00babc) 55%,
    transparent
  );
  background: color-mix(
    in srgb,
    var(--theme-color, #00babc) 14%,
    transparent
  );
  color: var(--theme-color, #00babc);
}
.achievements-container
  .achievements-nav
  > .achievements-nav-item
  > input.filter-trigger:focus-visible
  + label,
.achievements-container
  .achievements-nav--filters
  input.filter-trigger:focus-visible
  + label {
  outline: 2px solid
    color-mix(in srgb, var(--theme-color, #00babc) 60%, transparent);
  outline-offset: 2px;
}

/* Tier / occurrence filters: compact toolbar with custom checkboxes. */
.achievements-container .achievements-nav--filter-container {
  display: flex;
  flex-wrap: wrap;
  gap: 10px;
  margin: 0 0 16px;
  border: 0 !important;
  box-shadow: none !important;
}
.achievements-container
  .achievements-nav--filter-container
  > .achievements-nav--filters {
  float: none !important;
  flex: 1 1 22rem;
  width: auto !important;
  max-width: none !important;
  padding: 0 !important;
  margin: 0;
  border: 0 !important;
  background: transparent !important;
  box-shadow: none !important;
}
.achievements-container
  .achievements-nav--filter-container
  > .achievements-nav--filters::before,
.achievements-container
  .achievements-nav--filter-container
  > .achievements-nav--filters::after {
  content: none !important;
  display: none !important;
}
.achievements-container
  .achievements-nav--filters
  form.achievements-nav-item {
  height: 100%;
  margin: 0;
  padding: 10px 12px 14px;
  border: 1px solid color-mix(in srgb, CanvasText 12%, transparent) !important;
  border-radius: 12px;
  background: color-mix(in srgb, Canvas 96%, CanvasText 4%);
  box-shadow: none !important;
}
.achievements-container .achievements-nav--filters .checkbox-inline {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 6px 8px;
  margin: 0;
  padding: 0;
}
.achievements-container .achievements-nav--filters .filter-title {
  flex: 0 0 auto;
  margin-right: 2px;
  color: CanvasText;
  font-size: 0.68rem;
  font-weight: 700;
  letter-spacing: 0.06em;
  line-height: 1.4;
  text-transform: uppercase;
  opacity: 0.55;
}
.achievements-container .achievements-nav--filters label {
  display: inline-flex;
  align-items: center;
  gap: 5px;
  margin: 0;
  padding: 3px 9px 3px 6px;
  border: 1px solid color-mix(in srgb, CanvasText 14%, transparent);
  border-radius: 999px;
  background: color-mix(in srgb, CanvasText 4%, transparent);
  color: CanvasText;
  font-size: 0.75rem;
  font-weight: 600;
  line-height: 1.4;
  cursor: pointer;
  user-select: none;
  opacity: 0.85;
  transition: background 120ms ease, border-color 120ms ease, color 120ms ease;
}
.achievements-container .achievements-nav--filters label:hover {
  background: color-mix(in srgb, CanvasText 9%, transparent);
  opacity: 1;
}
.achievements-container .achievements-nav--filters label > span {
  display: inline-block;
  flex: none;
  width: 0.8rem;
  height: 0.8rem;
  border: 1px solid color-mix(in srgb, CanvasText 30%, transparent);
  border-radius: 4px;
  background: transparent !important;
}
.achievements-container
  .achievements-nav--filters
  .checkbox-inline
  input[type="checkbox"]:checked
  + label {
  border-color: color-mix(
    in srgb,
    var(--theme-color, #00babc) 55%,
    transparent
  );
  background: color-mix(
    in srgb,
    var(--theme-color, #00babc) 12%,
    transparent
  );
  color: var(--theme-color, #00babc);
  opacity: 1;
}
.achievements-container
  .achievements-nav--filters
  .checkbox-inline
  input[type="checkbox"]:checked
  + label
  > span {
  border-color: var(--theme-color, #00babc);
  background: var(--theme-color, #00babc) !important;
  box-shadow: inset 0 0 0 2px Canvas;
}

/* Achievements grid: cards in an auto-filling responsive grid. */
.achievements-container #achievement-list--container {
  clear: both;
}
.achievements-container #achievement-list,
.achievement-list {
  display: grid !important;
  grid-template-columns: repeat(auto-fill, minmax(min(100%, 19rem), 1fr));
  gap: 12px;
  width: 100% !important;
  margin: 0 !important;
  padding: 0 !important;
  list-style: none;
}
.achievements-container .achievement-item {
  float: none !important;
  width: auto !important;
  max-width: none !important;
  min-height: 0;
  margin: 0 !important;
  padding: 0 !important;
  clear: none !important;
}

/* Card surface. */
#achievement-list .achievement-item--container {
  position: relative;
  display: flex !important;
  align-items: stretch;
  height: 100%;
  min-height: 8.25rem;
  margin: 0 !important;
  padding: 0 !important;
  border: 1px solid color-mix(in srgb, CanvasText 14%, transparent) !important;
  border-radius: 14px !important;
  background: color-mix(in srgb, Canvas 94%, CanvasText 6%) !important;
  box-shadow: none !important;
  overflow: visible;
  opacity: 1 !important;
  transition: background 120ms ease, border-color 120ms ease;
}
#achievement-list .achievement-item--container:hover {
  border-color: color-mix(in srgb, CanvasText 22%, transparent) !important;
  background: color-mix(in srgb, Canvas 90%, CanvasText 10%) !important;
}
#achievement-list .achievement-item--container[data-done="false"] {
  border-style: dashed !important;
  background: color-mix(in srgb, Canvas 96%, CanvasText 4%) !important;
}
#achievement-list
  .achievement-item--container[data-done="false"]
  .achievement-item--content,
#achievement-list
  .achievement-item--container[data-done="false"]
  .achievement-item--image {
  filter: grayscale(1);
  opacity: 0.62;
}
#achievement-list
  .achievement-item--container[data-done="false"]
  .achievement-item--progress-success
  .progress-bar {
  background: color-mix(in srgb, CanvasText 32%, transparent) !important;
}

#achievement-list .achievement-item--content {
  flex: 1 1 auto;
  display: flex !important;
  flex-direction: column;
  gap: 5px;
  min-width: 0;
  padding: 13px 14px;
}

#achievement-list .achievement-item--content h1 {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 8px;
  margin: 0 !important;
  padding: 0 !important;
  border: 0 !important;
  color: CanvasText !important;
  font-family: inherit;
  font-size: 0.96rem;
  font-weight: 700;
  line-height: 1.35;
}
#achievement-list
  .achievement-item--content
  .achievement-item--status
  .achieved
  h6 {
  margin: 0 !important;
  padding: 0 !important;
  border: 0 !important;
  color: var(--success-color, #5cb85c) !important;
  font-family: inherit;
  font-size: 0.72rem;
  font-weight: 700;
  line-height: 1.3;
  letter-spacing: 0.04em;
  text-transform: uppercase;
}
#achievement-list .achievement-item--content > p {
  flex: 1 1 auto;
  margin: 0 !important;
  color: CanvasText;
  font-size: 0.8rem;
  line-height: 1.5;
  opacity: 0.68;
}
#achievement-list .achievement-item--content h1 .iconf-trophy {
  display: inline-flex;
  flex: none;
  align-items: center;
  justify-content: center;
  float: none !important;
  width: 1.45rem;
  height: 1.45rem;
  margin: 0 !important;
  padding: 0;
  border: 1px solid color-mix(in srgb, #e0a800 45%, transparent);
  border-radius: 8px;
  background: color-mix(in srgb, #e0a800 12%, transparent) !important;
  color: #e0a800 !important;
  font-size: 0.72rem;
  line-height: 1;
}

/* Right-hand icon tile. */
#achievement-list .achievement-item--image {
  position: relative;
  display: flex !important;
  flex: 0 0 7.5rem;
  flex-direction: column;
  align-items: center;
  justify-content: space-between;
  gap: 4px;
  width: 7.5rem;
  padding: 10px 12px 8px;
  border-left: 1px solid color-mix(in srgb, CanvasText 10%, transparent);
  background: transparent !important;
}
#achievement-list .achievement-item--image img {
  display: block;
  width: 100%;
  max-width: 4.75rem;
  height: auto;
  max-height: 4.75rem;
  object-fit: contain;
}
#achievement-list .achievement-item--image .${TROPHY_CLASS} {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 100%;
  max-width: 3.5rem;
  background: transparent !important;
  color: color-mix(in srgb, CanvasText 38%, transparent);
}
#achievement-list .achievement-item--image .${TROPHY_CLASS} svg {
  display: block;
  width: 100%;
  height: auto;
}

/* Tier badges sit on the bottom edge of the achievement icon. */
#achievement-list .achievement-item--tier {
  position: relative;
  z-index: 1;
  display: inline-flex !important;
  align-items: center;
  justify-content: center;
  width: auto !important;
  height: auto !important;
  margin: 0;
  padding: 2px 7px;
  border: 1px solid transparent;
  border-radius: 999px;
  background: color-mix(in srgb, CanvasText 10%, transparent) !important;
  background-image: none !important;
  color: CanvasText;
  font-family: inherit;
  font-size: 0.6rem;
  font-weight: 700;
  letter-spacing: 0.04em;
  line-height: 1.4;
  text-transform: uppercase;
  white-space: nowrap;
}
#achievement-list .achievement-item--tier[data-tier="none"] {
  display: none !important;
}
#achievement-list .achievement-item--tier[data-tier="easy"] {
  border-color: color-mix(in srgb, #cd7f32 45%, transparent);
  background: color-mix(in srgb, #cd7f32 14%, transparent) !important;
  color: #cd7f32;
}
#achievement-list .achievement-item--tier[data-tier="medium"] {
  border-color: color-mix(in srgb, #9aa4b2 45%, transparent);
  background: color-mix(in srgb, #9aa4b2 16%, transparent) !important;
  color: #9aa4b2;
}
#achievement-list .achievement-item--tier[data-tier="hard"] {
  border-color: color-mix(in srgb, #e0a800 45%, transparent);
  background: color-mix(in srgb, #e0a800 14%, transparent) !important;
  color: #e0a800;
}
#achievement-list .achievement-item--tier[data-tier="challenge"] {
  border-color: color-mix(in srgb, #52c4d8 45%, transparent);
  background: color-mix(in srgb, #52c4d8 14%, transparent) !important;
  color: #52c4d8;
}

/* Status row: achieved chip or progress + claim action. */
#achievement-list .achievement-item--status {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 8px;
  margin-top: 5px;
}
#achievement-list .achievement-item--status .icon.icon-check-4 {
  display: inline-flex;
  flex: none;
  align-items: center;
  justify-content: center;
  width: 1.5rem;
  height: 1.5rem;
  border-radius: 999px;
  background: color-mix(
    in srgb,
    var(--success-color, #5cb85c) 16%,
    transparent
  ) !important;
  color: var(--success-color, #5cb85c) !important;
  font-size: 0.78rem;
  line-height: 1;
}
#achievement-list .achievement-item--status .achieved {
  display: flex;
  flex-wrap: wrap;
  align-items: baseline;
  gap: 2px 6px;
  padding: 3px 9px;
  border: 1px solid
    color-mix(in srgb, var(--success-color, #5cb85c) 40%, transparent);
  border-radius: 9px;
  background: color-mix(
    in srgb,
    var(--success-color, #5cb85c) 10%,
    transparent
  );
}
#achievement-list .achievement-item--status .achieved p {
  margin: 0 !important;
  color: CanvasText;
  font-size: 0.72rem;
  line-height: 1.3;
  opacity: 0.7;
}

#achievement-list .achievement-item--progress-success {
  flex: 1 1 100%;
  width: 100%;
  min-width: 0;
}
#achievement-list .achievement-item--progress-success .progress-container {
  float: none !important;
  width: 100% !important;
  margin: 0;
  padding: 0 !important;
}
#achievement-list .achievement-item--progress-success .progress {
  position: relative;
  height: 0.5rem;
  margin: 0;
  border: 0;
  border-radius: 999px;
  overflow: visible !important;
  background: color-mix(in srgb, CanvasText 10%, transparent) !important;
  box-shadow: none !important;
}
#achievement-list .achievement-item--progress-success .progress-bar {
  border-radius: 999px;
  background: var(--theme-color, #00babc) !important;
  box-shadow: none !important;
}
#achievement-list .achievement-item--progress-success .progress::after {
  content: attr(data-original-title);
  position: absolute;
  top: 50%;
  right: 0;
  padding: 0 4px;
  border-radius: 6px;
  background: Canvas;
  color: CanvasText;
  font-size: 0.68rem;
  font-weight: 700;
  line-height: 1.2;
  opacity: 0.75;
  pointer-events: none;
  transform: translateY(-50%);
}
#achievement-list .ach-claim {
  margin-left: auto;
}
#achievement-list .ach-claim .btn,
#achievement-list .ach-claim-link {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  margin: 0 !important;
  padding: 5px 13px !important;
  border: 1px solid
    color-mix(in srgb, var(--theme-color, #00babc) 45%, transparent) !important;
  border-radius: 9px !important;
  background: color-mix(
    in srgb,
    var(--theme-color, #00babc) 12%,
    transparent
  ) !important;
  color: var(--theme-color, #00babc) !important;
  font-size: 0.78rem;
  font-weight: 600;
  line-height: 1.4 !important;
  text-shadow: none !important;
  box-shadow: none !important;
}
#achievement-list .ach-claim .btn:hover,
#achievement-list .ach-claim .btn:focus,
#achievement-list .ach-claim-link:hover,
#achievement-list .ach-claim-link:focus {
  background: color-mix(
    in srgb,
    var(--theme-color, #00babc) 24%,
    transparent
  ) !important;
  color: var(--theme-color, #00babc) !important;
  text-decoration: none;
}

/* Claim modal: same card / chip language as the rest of the page. */
.achievements-container .modal-content {
  border: 1px solid color-mix(in srgb, CanvasText 14%, transparent);
  border-radius: 14px;
  background: color-mix(in srgb, Canvas 96%, CanvasText 4%);
  color: CanvasText;
  box-shadow: 0 18px 48px rgba(0, 0, 0, 0.3);
}
.achievements-container .modal-header {
  padding: 14px 16px;
  border-bottom: 1px solid
    color-mix(in srgb, CanvasText 10%, transparent);
}
.achievements-container .modal-title {
  margin: 0;
  color: CanvasText !important;
  font-size: 1.05rem;
  font-weight: 700;
  line-height: 1.35;
}
.achievements-container .modal-header .close {
  color: CanvasText;
  font-size: 1.4rem;
  line-height: 1;
  text-shadow: none;
  opacity: 0.65;
}
.achievements-container .modal-header .close:hover {
  opacity: 1;
}
.achievements-container .modal-body {
  padding: 14px 16px;
  color: CanvasText;
  font-size: 0.86rem;
  line-height: 1.6;
}
.achievements-container .modal-body b {
  color: CanvasText;
  font-weight: 700;
}
.achievements-container .modal-body .content_claim,
.achievements-container .modal-body textarea.form-control {
  width: 100%;
  min-height: 6.5rem;
  margin-top: 6px;
  padding: 9px 10px;
  border: 1px solid color-mix(in srgb, CanvasText 16%, transparent);
  border-radius: 10px;
  background: color-mix(in srgb, CanvasText 4%, transparent);
  color: CanvasText;
  font-size: 0.85rem;
  line-height: 1.5;
  resize: vertical;
}
.achievements-container .modal-body .content_claim:focus,
.achievements-container .modal-body textarea.form-control:focus {
  outline: none;
  border-color: color-mix(
    in srgb,
    var(--theme-color, #00babc) 60%,
    transparent
  );
  box-shadow: 0 0 0 3px
    color-mix(in srgb, var(--theme-color, #00babc) 16%, transparent);
}
.achievements-container .modal-footer {
  display: flex;
  justify-content: flex-end;
  gap: 8px;
  padding: 12px 16px;
  border-top: 1px solid color-mix(in srgb, CanvasText 10%, transparent);
}
.achievements-container .modal-footer .btn {
  margin: 0 !important;
  padding: 6px 14px !important;
  border: 1px solid color-mix(in srgb, CanvasText 16%, transparent) !important;
  border-radius: 10px !important;
  background: transparent !important;
  color: CanvasText !important;
  font-size: 0.84rem;
  font-weight: 600;
  line-height: 1.4 !important;
  text-shadow: none !important;
  box-shadow: none !important;
}
.achievements-container .modal-footer .btn:hover,
.achievements-container .modal-footer .btn:focus {
  background: color-mix(in srgb, CanvasText 10%, transparent) !important;
}
.achievements-container .modal-footer .btn-primary,
.achievements-container .modal-footer .claim_button {
  border-color: transparent !important;
  background: var(--theme-color, #00babc) !important;
  color: #fff !important;
}
.achievements-container .modal-footer .btn-primary:disabled,
.achievements-container .modal-footer .claim_button:disabled {
  opacity: 0.45;
  cursor: not-allowed;
}

@media (max-width: 640px) {
  .container-item.row.achievements-container {
    padding: 8px 12px 28px !important;
  }
  .container-item.achievements-container .achievement-progress-item {
    flex-wrap: wrap;
    gap: 6px 12px;
  }
  .achievements-container
    .achievements-nav--filter-container
    > .achievements-nav--filters {
    flex-basis: 100%;
  }
  #achievement-list .achievement-item--image {
    flex-basis: 5.75rem;
    width: 5.75rem;
    padding: 10px;
  }
  #achievement-list .achievement-item--image img {
    max-width: 3.75rem;
    max-height: 3.75rem;
  }
  #achievement-list .achievement-item--image .${TROPHY_CLASS} {
    max-width: 2.9rem;
  }
  #achievement-list .achievement-item--content {
    padding: 11px 12px;
  }
}
`;

function makeTrophy(): HTMLElement {
  const holder = document.createElement("span");
  holder.className = TROPHY_CLASS;
  holder.setAttribute("aria-hidden", "true");
  const doc = new DOMParser().parseFromString(TROPHY_SVG, "image/svg+xml");
  const source = doc.documentElement;
  if (source?.nodeName.toLowerCase() === "svg") {
    const svg = document.importNode(source, true);
    svg.setAttribute("width", "100%");
    svg.setAttribute("height", "100%");
    svg.setAttribute("focusable", "false");
    holder.appendChild(svg);
  }
  return holder;
}

function replaceWithTrophy(img: HTMLImageElement): void {
  if (img.dataset.ftTrophy === "1") return;
  img.dataset.ftTrophy = "1";
  img.replaceWith(makeTrophy());
}

/** Fall back to the trophy icon when an achievement has no usable picture. */
function decorateAchievementIcons(): void {
  for (const tile of document.querySelectorAll<HTMLElement>(
    "#achievement-list .achievement-item--image",
  )) {
    const img = tile.querySelector<HTMLImageElement>("img");
    if (!img) {
      if (!tile.querySelector(`.${TROPHY_CLASS}`)) {
        tile.appendChild(makeTrophy());
      }
      continue;
    }
    if (img.dataset.ftTrophy === "1") continue;
    const src = img.getAttribute("src")?.trim() ?? "";
    if (!src) {
      replaceWithTrophy(img);
      continue;
    }
    img.addEventListener("error", () => replaceWithTrophy(img), { once: true });
    if (img.complete && img.naturalWidth === 0) replaceWithTrophy(img);
  }
}

/** Injects the achievements page restyle once per document. */
export function initAchievementsPageStyles(): boolean {
  if (!isAchievementsPage()) return false;
  if (!document.getElementById(STYLE_ID)) {
    const style = document.createElement("style");
    style.id = STYLE_ID;
    style.textContent = CSS;
    (document.head ?? document.documentElement).appendChild(style);
  }
  decorateAchievementIcons();
  return true;
}
