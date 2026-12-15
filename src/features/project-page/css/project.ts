/** Project page: summary actions, status box, children, facts, attachments. */

export const PROJECT_CSS = `
/* "See my project page" sits in a wrapped link: stretch both so the action
   fills its summary column instead of hugging its label. */
.project-summary-item > a {
  display: block !important;
  /* The item can be a centred flex row: stretch the wrapper so the button
     spans the whole column instead of hugging its label. */
  flex: 1 1 100% !important;
  width: 100% !important;
  max-width: 100% !important;
  box-sizing: border-box;
  margin: 0 !important;
  padding: 0 !important;
}
/* Every summary action (See my project page, Register, Retry, Unregister),
   whether it is a button or a link styled as one. */
.project-summary-item .btn {
  margin: 0 !important;
  display: flex !important;
  justify-content: center;
  align-items: center;
  width: 100% !important;
  max-width: 100%;
  min-width: 0;
  /* The label is wider than the summary column: let it wrap instead of
     spilling out of the button. */
  white-space: normal;
  overflow-wrap: anywhere;
  line-height: 1.25;
  min-height: 2.75rem;
  padding: 0.6rem 0.5rem !important;
  font-size: 1.05rem !important;
  font-weight: 700;
  text-align: center;
  /* Same corner as the file rows and the other badges. */
  border-radius: 10px;
}


/* Big actions on the projects landing page (HOLY GRAPH / LIST). */
.btn.btn-xl,
.text-center > .btn.btn-xl {
  display: inline-flex !important;
  align-items: center;
  justify-content: center;
  min-height: 2.75rem;
  padding: 0.6rem 1.4rem !important;
  border-radius: 10px !important;
  font-weight: 700;
  letter-spacing: 0.02em;
  text-decoration: none;
}
.btn.btn-xl:hover {
  filter: brightness(1.08);
}

/* Status box (subscribed / fail / success): same corner as every other chip. */
.project-status-box,
#project-show .project-status-box {
  border-radius: 10px !important;
  overflow: hidden !important;
}
/* Whichever child paints the status colour, clip it too. */
.project-status-box * {
  border-radius: 10px !important;
}

/* Nested projects in the summary ("Rushes" children): same chip rows. */
.project-summary-item.project-children {
  display: flex;
  flex-direction: column;
  gap: 6px;
}
.project-children .project-list-item {
  margin: 0;
}
.project-children .project-list-item > a {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 6px 10px;
  border-radius: 10px;
  border: 1px solid color-mix(in srgb, currentColor 14%, transparent);
  background: color-mix(in srgb, currentColor 4%, transparent);
  color: inherit;
  font-size: 0.82rem;
  font-weight: 600;
  text-decoration: none;
}
.project-children .project-list-item > a:hover {
  background: color-mix(in srgb, currentColor 10%, transparent);
}
.project-children .pull-right {
  display: inline-flex;
  align-items: center;
  margin-left: auto;
  float: none !important;
}
.project-children .project-status-icon {
  width: 1rem;
  height: 1rem;
  opacity: 0.6;
}

/* Summary facts ("Solo · about 120 hours · 2646 XP"): small chips. */
.project-summary-item:has(> .ft-pp-fact) {
  display: flex !important;
  flex-wrap: wrap;
  align-items: center;
  gap: 6px;
  width: 100%;
}
.ft-pp-fact {
  display: inline-flex;
  align-items: center;
  padding: 4px 11px;
  border-radius: 10px;
  background: color-mix(in srgb, currentColor 8%, transparent);
  color: inherit;
  font-size: 0.9rem;
  font-weight: 600;
  line-height: 1.55;
  white-space: nowrap;
}

/* Attachments: give Intra's plain list the file rows the old redesign had. */
.project-attachments-list {
  display: flex;
  flex-direction: column;
  gap: 6px;
}
.project-attachment-item {
  margin: 0;
}
/* The /mine page can list the same items without the wrapper: space them too. */
.project-attachment-item + .project-attachment-item {
  margin-top: 6px;
}
.project-attachments-list > .project-attachment-item + .project-attachment-item {
  margin-top: 0;
}
.project-attachment-item h4.attachment-name {
  position: relative;
  /* Intra lays this header out as a column; force one row so the file glyph,
     the filename and the download action line up. */
  display: flex !important;
  flex-direction: row !important;
  align-items: center !important;
  gap: 10px;
  margin: 0;
  padding: 9px 12px;
  border-radius: 10px;
  background: color-mix(in srgb, currentColor 6%, transparent);
  font-size: 0.9rem;
  font-weight: 600;
  transition: background 120ms ease;
}
.project-attachment-item h4.attachment-name:hover {
  background: color-mix(in srgb, currentColor 11%, transparent);
}
.project-attachment-item h4.attachment-name > a {
  flex: 1;
  min-width: 0;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  color: inherit;
  text-decoration: none;
}
/* The whole row opens the file, not just the filename text. */
.project-attachment-item h4.attachment-name > a::after {
  content: "";
  position: absolute;
  inset: 0;
  border-radius: inherit;
}
/* No glyph before the filename: the row is name + download action. */
.project-attachment-item h4.attachment-name > .icon-file {
  display: none !important;
}
.project-attachment-item h4.attachment-name::after {
  content: "";
  flex: none;
  width: 1rem;
  height: 1rem;
  margin-left: auto;
  background: currentColor;
  opacity: 0.5;
  -webkit-mask: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='none' stroke='black' stroke-width='2' stroke-linecap='round' stroke-linejoin='round'%3E%3Cpath d='M12 15V3'/%3E%3Cpath d='M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4'/%3E%3Cpath d='m7 10 5 5 5-5'/%3E%3C/svg%3E")
    center / contain no-repeat;
  mask: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='none' stroke='black' stroke-width='2' stroke-linecap='round' stroke-linejoin='round'%3E%3Cpath d='M12 15V3'/%3E%3Cpath d='M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4'/%3E%3Cpath d='m7 10 5 5 5-5'/%3E%3C/svg%3E")
    center / contain no-repeat;
}
.project-attachment-item h4.attachment-name:hover::after {
  opacity: 1;
}

/* External links (a YouTube playlist, a docs site…) open in a new window: swap
   the download glyph for an "open externally" one and drop the link glyph. */
.project-attachment-item
  h4.attachment-name:has(> [class*="icon-link"])
  > [class*="icon-link"] {
  display: none !important;
}
.project-attachment-item
  h4.attachment-name:has(> [class*="icon-link"])::after,
:is(div, li, p):has(> .preview-icon):has(
    > a[href^="http"]:not([href*="cdn.intra.42.fr"])
  )::after {
  -webkit-mask: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='none' stroke='black' stroke-width='2' stroke-linecap='round' stroke-linejoin='round'%3E%3Cpath d='M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6'/%3E%3Cpath d='M15 3h6v6'/%3E%3Cpath d='M10 14 21 3'/%3E%3C/svg%3E")
    center / contain no-repeat;
  mask: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='none' stroke='black' stroke-width='2' stroke-linecap='round' stroke-linejoin='round'%3E%3Cpath d='M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6'/%3E%3Cpath d='M15 3h6v6'/%3E%3Cpath d='M10 14 21 3'/%3E%3C/svg%3E")
    center / contain no-repeat;
}

/* The /mine page ships the file glyph as an inline Lucide SVG instead of the
   icon font, and its rows have no .attachment-name wrapper. Same row, same
   download affordance on the right. */
:is(div, li, p):has(> .preview-icon) {
  position: relative;
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 9px 12px;
  border-radius: 10px;
  background: color-mix(in srgb, currentColor 6%, transparent);
  font-size: 0.9rem;
  font-weight: 600;
  transition: background 120ms ease;
}
:is(div, li, p):has(> .preview-icon):hover {
  background: color-mix(in srgb, currentColor 11%, transparent);
}
:is(div, li, p):has(> .preview-icon) > .preview-icon {
  flex: none;
  width: 1rem;
  height: 1rem;
  opacity: 0.55;
}
:is(div, li, p):has(> .preview-icon) > a {
  flex: 1;
  min-width: 0;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  color: inherit;
  text-decoration: none;
}
:is(div, li, p):has(> .preview-icon)::after {
  content: "";
  flex: none;
  width: 1rem;
  height: 1rem;
  margin-left: auto;
  background: currentColor;
  opacity: 0.5;
  -webkit-mask: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='none' stroke='black' stroke-width='2' stroke-linecap='round' stroke-linejoin='round'%3E%3Cpath d='M12 15V3'/%3E%3Cpath d='M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4'/%3E%3Cpath d='m7 10 5 5 5-5'/%3E%3C/svg%3E")
    center / contain no-repeat;
  mask: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='none' stroke='black' stroke-width='2' stroke-linecap='round' stroke-linejoin='round'%3E%3Cpath d='M12 15V3'/%3E%3Cpath d='M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4'/%3E%3Cpath d='m7 10 5 5 5-5'/%3E%3C/svg%3E")
    center / contain no-repeat;
}
:is(div, li, p):has(> .preview-icon):hover::after {
  opacity: 1;
}

/* Statistics (the four Highcharts panels): collapsed by default. The charts
   keep their full width while hidden (max-height, not display) so Highcharts
   still measures them correctly, then the toggle reveals the row. */
.row:has(> #project-chart-success) {
  margin-bottom: 0;
}
.row:has(> #project-chart-success):not(.ft-pp-charts-open) {
  max-height: 0;
  overflow: hidden;
}
.ft-pp-charts-toggle {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  width: fit-content;
  min-height: 2.4rem;
  margin: 12px auto 16px;
  padding: 8px 18px;
  border-radius: 10px;
  border: 1px solid color-mix(in srgb, CanvasText 20%, transparent);
  background: color-mix(in srgb, Canvas 88%, CanvasText 12%);
  color: inherit;
  font-size: 0.9rem;
  font-weight: 600;
  cursor: pointer;
}
.ft-pp-charts-toggle:hover {
  background: color-mix(in srgb, Canvas 82%, CanvasText 18%);
}
.ft-pp-charts-toggle::after {
  content: "";
  flex: none;
  width: 1rem;
  height: 1rem;
  background: currentColor;
  -webkit-mask: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='none' stroke='black' stroke-width='2' stroke-linecap='round' stroke-linejoin='round'%3E%3Cpath d='m6 9 6 6 6-6'/%3E%3C/svg%3E")
    center / contain no-repeat;
  mask: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='none' stroke='black' stroke-width='2' stroke-linecap='round' stroke-linejoin='round'%3E%3Cpath d='m6 9 6 6 6-6'/%3E%3C/svg%3E")
    center / contain no-repeat;
  transition: transform 120ms ease;
}
.ft-pp-charts-toggle[aria-expanded="true"]::after {
  transform: rotate(180deg);
}

/* Tooltips (dated spans, avatars, marks): dark bubble with light text. The
   ID-level specificity keeps Intra's own tooltip rules from recolouring it. */
html :is(body, #project-show) .tooltip,
html :is(body, #project-show) .tooltip * {
  color: #f2f4f8 !important;
}
html :is(body, #project-show) .tooltip-inner {
  padding: 6px 10px;
  border-radius: 8px;
  background-color: #1e212a !important;
  color: #f2f4f8 !important;
  font-size: 0.78rem;
  font-weight: 600;
}
html :is(body, #project-show) .tooltip.top .tooltip-arrow {
  border-top-color: #1e212a !important;
}
html :is(body, #project-show) .tooltip.bottom .tooltip-arrow {
  border-bottom-color: #1e212a !important;
}
html :is(body, #project-show) .tooltip.left .tooltip-arrow {
  border-left-color: #1e212a !important;
}
html :is(body, #project-show) .tooltip.right .tooltip-arrow {
  border-right-color: #1e212a !important;
}

/* The project panel follows the same corner language as the cards. */
#project-show {
  border-radius: 10px;
}

/* Summary column + description: let the description take the rest of the row
   instead of being sized to the full parent width and spilling right. */
.project-main {
  display: flex !important;
  flex-wrap: nowrap;
  align-items: flex-start;
  width: 100%;
  min-width: 0;
}
.project-summary {
  flex: 0 0 auto;
  min-width: 0;
}
.project-description {
  flex: 1 1 0 !important;
  width: auto !important;
  min-width: 0 !important;
  max-width: 100% !important;
}
/* Keep the summary under the fixed navbar while the description scrolls past,
   so the status and actions stay reachable. Desktop only: below that the
   forced nowrap row leaves a tall summary beside a squeezed description. */
@media (min-width: 992px) {
  .project-summary {
    position: sticky;
    top: calc(var(--ft-navbar-height, 56px) + 16px);
    align-self: flex-start;
    z-index: 1;
  }
}
/* Very short windows: a full-height summary would be cut off below the fold,
   so let the column scroll on its own instead. */
@media (min-width: 992px) and (max-height: 640px) {
  .project-summary {
    max-height: calc(100vh - var(--ft-navbar-height, 56px) - 32px);
    overflow-y: auto;
    overscroll-behavior: contain;
  }
}
/* Small screens: the forced nowrap row squeezed the description and the teams
   accordion beside the summary. Give every column the full width so the
   description (and the teams under it) land below the summary instead. */
@media (max-width: 991px) {
  .project-main {
    flex-wrap: wrap;
    row-gap: 18px;
  }
  .project-main > *,
  .teams-accordion {
    flex: 1 1 100% !important;
    width: 100% !important;
    max-width: 100% !important;
  }
}

/* Project header: owner link, project name and the settings gear on one row. */
.project-header {
  margin: 0 0 18px;
}
.project-header h3 {
  position: relative;
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: center;
  gap: 10px;
  margin: 0;
  font-size: 1.55rem;
  font-weight: 700;
  line-height: 1.25;
  letter-spacing: -0.01em;
}
.project-header h3 > a {
  color: inherit;
  text-decoration: none;
}
/* "USER's" and the project name share the title styling; keep the grey span
   visible since Intra can put counters ("2 retries") in it. */
/* Settings gear: same chip language as the other action buttons. It is taken
   out of the flow so the title can stay centred. */
.project-header .project-dropdown {
  position: absolute;
  top: 50%;
  right: 0;
  z-index: 1000;
  transform: translateY(-50%);
}
.project-header .project-dropdown > .btn {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 2rem;
  height: 2rem;
  padding: 0;
  border-radius: 10px;
  border: 1px solid color-mix(in srgb, currentColor 18%, transparent);
  background: color-mix(in srgb, currentColor 6%, transparent);
  color: inherit;
  font-size: 0.95rem;
  line-height: 1;
}
.project-header .project-dropdown > .btn:hover {
  background: color-mix(in srgb, currentColor 12%, transparent);
}
/* Open the menu towards the page instead of past its right edge. */
.project-header .project-dropdown .dropdown-menu {
  right: 0;
  left: auto;
  min-width: 12rem;
  margin-top: 6px;
  padding: 6px;
  border-radius: 10px;
}
.project-header .project-dropdown .dropdown-menu a {
  display: block;
  padding: 6px 10px;
  border-radius: 8px;
  color: inherit;
  text-decoration: none;
}
.project-header .project-dropdown .dropdown-menu a:hover {
  background: color-mix(in srgb, currentColor 8%, transparent);
}

/* Project description: small section labels and comfortable copy. */
.project-description {
  line-height: 1.6;
}
.project-description .project-desc-item {
  margin: 0 0 20px;
}
.project-description .project-desc-item:not(:has(*)) {
  display: none;
}
.project-description .project-desc-item h4 {
  margin: 0 0 8px;
  font-size: 0.72rem;
  font-weight: 700;
  line-height: 1.2;
  letter-spacing: 0.05em;
  text-transform: uppercase;
  opacity: 0.55;
}
.project-description .project-desc-item > p {
  margin: 0;
  font-size: 0.92rem;
  line-height: 1.65;
  text-align: left !important;
  opacity: 0.9;
}

/* Team card ("USER's group") inside the description. */
.team-item {
  flex: 1 1 auto;
  min-width: 0;
  max-width: 100%;
  margin-bottom: 10px;
  padding: 0 !important;
  border: 1px solid color-mix(in srgb, CanvasText 14%, transparent) !important;
  border-radius: 10px !important;
  background: color-mix(in srgb, Canvas 94%, CanvasText 6%) !important;
}
.team-header {
  display: block;
  padding: 12px 14px;
  border-radius: 10px 10px 0 0;
  color: inherit;
  text-decoration: none;
}
.team-header:hover {
  background: color-mix(in srgb, CanvasText 4%, transparent);
}
.team-header > div {
  display: flex;
  flex-wrap: nowrap;
  align-items: center;
  gap: 10px;
  width: 100%;
  min-width: 0;
}
.team-name {
  min-width: 0;
  overflow: hidden;
  font-size: 0.95rem;
  font-weight: 600;
  text-overflow: ellipsis;
  white-space: nowrap;
}
.team-mark {
  flex: none;
  margin-left: auto;
  display: inline-flex;
  align-items: center;
  gap: 8px;
}
/* Locked / closed / corrected dots: always visible — ring when not done. */
.team-status-dot {
  display: inline-flex !important;
  flex: none !important;
  align-items: center;
  justify-content: center;
  width: 0.9rem !important;
  height: 0.9rem !important;
  min-height: 0 !important;
  min-width: 0.9rem !important;
  margin: 0 !important;
  padding: 0 !important;
  border: 0 !important;
  border-radius: 0 !important;
  background: none !important;
  font-size: 0 !important;
  line-height: 1;
}
.team-status-dot::after {
  content: "";
  display: block;
  width: 0.62rem;
  height: 0.62rem;
  border: 1.5px solid #e0a800;
  border-radius: 50%;
  box-sizing: border-box;
  opacity: 0.9;
}
/* Status dots only belong to an open team card, and never when all are done. */
.team-mark .team-status-dot {
  display: none !important;
}
.team-item.ft-team-open .team-mark .team-status-dot {
  display: inline-flex !important;
}
.team-item.ft-team-open .team-mark.ft-dots-done .team-status-dot {
  display: none !important;
}
.team-status-dot.text-success::after {
  border-color: transparent;
  background: currentColor;
  opacity: 1;
}
.team-content {
  padding: 0 14px 14px;
  border-top: 1px solid color-mix(in srgb, CanvasText 10%, transparent);
}
.team-lock-and-close {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 7px;
  padding: 10px 0 0;
  font-size: 0.93rem;
  opacity: 0.85;
}
.team-lock-and-close b {
  font-weight: 600;
}
.team-lock-and-close .pull-right {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  margin-left: auto;
  padding: 4px 10px;
  border-radius: 10px;
  border: 1px solid color-mix(in srgb, CanvasText 16%, transparent);
  background: color-mix(in srgb, CanvasText 6%, transparent);
  color: inherit;
  font-size: 0.78rem;
  font-weight: 600;
  text-decoration: none;
  opacity: 1;
}
.team-lock-and-close .pull-right:hover {
  background: color-mix(in srgb, CanvasText 12%, transparent);
}
.team-content hr {
  margin: 12px 0;
  border-color: color-mix(in srgb, CanvasText 10%, transparent);
}
.team-title {
  display: flex;
  align-items: center;
  gap: 6px;
  margin: 0 0 8px;
  font-size: 0.8rem;
  font-weight: 700;
  letter-spacing: 0.04em;
  text-transform: uppercase;
  color: CanvasText;
  opacity: 0.9;
}
/* Git URL field, wherever Intra renders it: the URL takes the whole row. */
.input-group:has(> input[data-git-url]) {
  display: flex;
  align-items: stretch;
  width: 100%;
  overflow: hidden;
  border: 1px solid color-mix(in srgb, CanvasText 16%, transparent);
  border-radius: 12px;
  background: color-mix(in srgb, CanvasText 4%, transparent);
}
input[data-git-url] {
  flex: 1 1 auto;
  width: 100%;
  min-width: 0;
  min-height: 3.6rem;
  padding: 10px 16px;
  border: 0 !important;
  border-radius: 0 !important;
  box-shadow: none !important;
  background: transparent !important;
  color: inherit;
  font-family: var(--font-mono, monospace);
  font-size: 0.88rem;
}
.input-group:has(> input[data-git-url]) > .input-group-addon {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  border: 0 !important;
  border-left: 1px solid color-mix(in srgb, CanvasText 12%, transparent) !important;
  border-radius: 0 !important;
  min-width: 4rem;
  padding: 0 22px;
  font-size: 1rem;
  background: color-mix(in srgb, CanvasText 8%, transparent) !important;
  color: inherit;
  cursor: pointer;
}
.input-group:has(> input[data-git-url]) > .input-group-addon:hover {
  background: color-mix(in srgb, CanvasText 14%, transparent) !important;
}

/* Git repository: one pill holding the clone URL and the copy button. */
.team-repo {
  width: 100%;
}
.team-repo .input-group {
  display: flex;
  align-items: stretch;
  width: 100%;
  overflow: hidden;
  border: 1px solid color-mix(in srgb, CanvasText 16%, transparent);
  border-radius: 12px;
  background: color-mix(in srgb, CanvasText 4%, transparent);
}
.team-repo a {
  flex: 1 1 auto;
  min-width: 0;
  overflow: hidden;
  color: inherit;
  text-overflow: ellipsis;
  white-space: nowrap;
}
.team-repo .form-control {
  flex: 1 1 auto;
  min-width: 0;
  min-height: 3.6rem;
  padding: 10px 16px;
  border: 0 !important;
  border-radius: 0 !important;
  box-shadow: none !important;
  background: transparent !important;
  color: inherit;
  font-family: var(--font-mono, monospace);
  font-size: 0.88rem;
}
.team-repo .input-group-addon {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  border: 0 !important;
  border-left: 1px solid color-mix(in srgb, CanvasText 12%, transparent) !important;
  border-radius: 0 !important;
  min-width: 4rem;
  padding: 0 22px;
  font-size: 1rem;
  background: color-mix(in srgb, CanvasText 8%, transparent) !important;
  color: inherit;
  cursor: pointer;
}
.team-repo .input-group-addon:hover {
  background: color-mix(in srgb, CanvasText 14%, transparent) !important;
}
.team-actions .btn {
  min-height: 2.5rem;
  border-radius: 10px;
}
/* Team mark (0% / status dots) and the evaluation recap. */
.team-mark small:not(.team-status-dot) {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  min-height: 2.6rem;
  padding: 3px 12px;
  border-radius: 10px;
  border: 1px solid color-mix(in srgb, currentColor 35%, transparent);
  background: color-mix(in srgb, currentColor 12%, transparent);
  font-size: 0.9rem;
  font-weight: 700;
  line-height: 1;
}
.team-subtitle {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 6px;
  margin: 0 0 10px;
  font-size: 0.82rem;
  font-weight: 600;
  opacity: 0.85;
}
.correction-item {
  display: flex;
  flex-direction: column;
  gap: 10px;
}
.correction-item > .corrected-item {
  display: flex !important;
  align-items: center !important;
  gap: 12px;
  padding: 12px !important;
  border-radius: 10px !important;
  border: 1px solid color-mix(in srgb, CanvasText 12%, transparent) !important;
  background: color-mix(in srgb, CanvasText 3%, transparent) !important;
}
/* Split cards (evaluator comment + own feedback) stack their two blocks. */
.correction-item > .corrected-item[data-ft-split] {
  display: block !important;
}
.corrected-item .ft-pp-eval-row {
  display: flex;
  align-items: center;
  gap: 12px;
  margin-top: 8px;
}
.corrected-item .ft-pp-eval-row > .correction-comment-item,
.corrected-item .ft-pp-eval-row > .correction-comment-header {
  flex: 1 1 auto;
  min-width: 0;
  margin-top: 0;
}
.corrected-item .ft-pp-feedback {
  margin-top: 10px;
  padding-top: 10px;
  border-top: 1px solid color-mix(in srgb, CanvasText 10%, transparent);
}
.corrected-item a.ft-pp-avatar-link {
  flex: none;
  display: block;
  border-radius: 14px;
  overflow: hidden;
}
.corrected-item a.ft-pp-avatar-link:hover .bg-image-item {
  filter: brightness(1.08);
}
/* Grade badge pinned to the card's top right: "× incomplete 0%". */
.corrected-item .ft-pp-eval .corrected-header {
  position: relative;
  /* Keep the absolute badge inside the header box so it never spills over a
     taller comment underneath. */
  min-height: 1.9rem;
  padding-right: 10rem;
}
.corrected-item .ft-pp-eval .corrected-header > .pull-right {
  position: absolute;
  top: 0;
  right: 0;
  float: none !important;
  display: inline-flex;
  align-items: center;
  gap: 5px;
  margin: 0 !important;
  padding: 3px 11px;
  border: 1px solid color-mix(in srgb, currentColor 32%, transparent);
  border-radius: 10px;
  background: color-mix(in srgb, currentColor 12%, transparent);
  font-size: 0.8rem;
  font-weight: 800;
  line-height: 1.5;
  white-space: nowrap;
}
.corrected-item .ft-pp-eval .corrected-header > .pull-right [class^="icon-"],
.corrected-item .ft-pp-eval .corrected-header > .pull-right [class*=" icon-"] {
  font-size: 0.72rem;
}
.corrected-item .ft-pp-eval .corrected-header > .pull-right,
.corrected-item .ft-pp-eval .corrected-header > .pull-right .text-success,
.corrected-item .ft-pp-eval .corrected-header > .pull-right .text-danger {
  color: inherit;
}
.corrected-item .ft-pp-eval .corrected-header > .pull-right.is-success {
  border-color: color-mix(
    in srgb,
    var(--success-color, #5cb85c) 45%,
    transparent
  );
  background: color-mix(
    in srgb,
    var(--success-color, #5cb85c) 14%,
    transparent
  );
  color: var(--success-color, #5cb85c) !important;
}
.corrected-item .ft-pp-eval .corrected-header > .pull-right.is-danger {
  border-color: color-mix(
    in srgb,
    var(--fail-color, #d8636f) 45%,
    transparent
  );
  background: color-mix(in srgb, var(--fail-color, #d8636f) 14%, transparent);
  color: var(--fail-color, #d8636f) !important;
}
/* Flag reason inside the badge: plain text, not a nested pill. */
.corrected-item .ft-pp-eval .corrected-header > .pull-right .ft-pp-grade-flag {
  /* Inherit the badge's tone; a generic header rule forces CanvasText. */
  color: inherit !important;
  font-size: 0.74rem;
  font-weight: 600;
  letter-spacing: 0.01em;
  line-height: 1.2;
  text-transform: lowercase;
  opacity: 1;
}

/* "Feedback this evaluation": compact accent chip, not a full-width button. */
.corrected-item .ft-pp-eval-row > .team-subtitle {
  flex: 0 0 auto;
  margin: 0 !important;
  opacity: 1;
}
.corrected-item .ft-pp-eval-row > .team-subtitle > .btn {
  display: inline-flex !important;
  align-items: center;
  gap: 6px;
  width: auto !important;
  margin: 0 !important;
  padding: 0 !important;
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
  line-height: 1.4;
  white-space: nowrap;
}
.corrected-item .ft-pp-eval-row > .team-subtitle > .btn:hover,
.corrected-item .ft-pp-eval-row > .team-subtitle > .btn:focus {
  background: color-mix(
    in srgb,
    var(--theme-color, #00babc) 24%,
    transparent
  ) !important;
  color: var(--theme-color, #00babc) !important;
  text-decoration: none;
}

.corrected-item .bg-image-item {
  display: block;
  flex: none;
  align-self: center !important;
  width: 4rem;
  height: 4rem;
  margin: 0 !important;
  border-radius: 14px !important;
  background-size: cover !important;
  background-position: center;
  background-repeat: no-repeat;
}
.corrected-item-text {
  flex: 1 1 auto;
  min-width: 0;
}
.corrected-header {
  display: block;
  font-size: 0.88rem;
  line-height: 1.6;
  color: CanvasText !important;
  text-align: left !important;
  opacity: 1;
}
.corrected-item .corrected-header,
.corrected-item .corrected-header *:not(.text-danger):not(.text-success) {
  color: CanvasText !important;
}
.corrected-header::after {
  content: "";
  display: block;
  clear: both;
}
.corrected-header b {
  font-weight: 700;
}
/* Evaluator names carry the accent. */
.corrected-item
  .corrected-header
  a[href]:not(.text-danger):not(.text-success),
.corrected-item
  .corrected-header
  span:not([data-long-date]):not(.text-danger):not(.text-success):not(
    .ft-pp-grade-flag
  ) {
  color: var(--theme-color, #00babc) !important;
  font-weight: 700;
  text-decoration: none;
}
.corrected-header a:hover {
  text-decoration: underline;
}
/* The mark sits at the end of the line. */
.corrected-header .pull-right {
  float: right;
  display: inline-flex;
  align-items: center;
  gap: 6px;
  font-size: 0.95rem;
  font-weight: 700;
  line-height: 1.4;
}
/* Separate "Evaluated by" from "Your feedback" inside the same card. */
.corrected-item-text .corrected-header ~ .corrected-header {
  margin-top: 10px;
  padding-top: 10px;
  border-top: 1px solid color-mix(in srgb, CanvasText 10%, transparent);
}
.correction-comment-item {
  margin-top: 8px;
  padding: 10px 12px !important;
  border-radius: 14px !important;
  border: 1px solid color-mix(in srgb, CanvasText 10%, transparent) !important;
  background: color-mix(in srgb, CanvasText 6%, transparent) !important;
  overflow-wrap: normal !important;
  word-break: normal !important;
  hyphens: none !important;
  opacity: 0.9;
}
.correction-comment-header {
  margin: 0;
}
.ft-pp-tests {
  display: flex;
  flex-direction: column;
  gap: 10px;
}
.ft-pp-tests-title {
  margin-bottom: 6px;
  font-size: 0.7rem;
  font-weight: 700;
  letter-spacing: 0.04em;
  text-transform: uppercase;
  opacity: 0.75;
}
.ft-pp-tests-chips {
  display: flex;
  flex-wrap: wrap;
  gap: 5px;
}
.ft-pp-test {
  font-size: 0.82rem;
  font-weight: 600;
  line-height: 1.5;
}
.ft-pp-test.is-ok {
  padding: 2px 10px;
  border-radius: 8px;
  border: 1px solid
    color-mix(in srgb, var(--success-color, #5cb85c) 45%, transparent);
  background: color-mix(in srgb, var(--success-color, #5cb85c) 12%, transparent);
  color: var(--success-color, #5cb85c);
  white-space: nowrap;
}
.ft-pp-tests-list {
  display: flex;
  flex-wrap: wrap;
  gap: 5px;
}
.ft-pp-tests-toggle {
  align-self: flex-start;
  padding: 2px 9px;
  border-radius: 8px;
  border: 1px solid color-mix(in srgb, CanvasText 16%, transparent);
  background: color-mix(in srgb, CanvasText 6%, transparent);
  color: inherit;
  font-size: 0.7rem;
  font-weight: 600;
  cursor: pointer;
}
.ft-pp-tests-toggle:hover {
  background: color-mix(in srgb, CanvasText 12%, transparent);
}
.ft-pp-tests-original {
  padding: 8px 10px;
  border-radius: 8px;
  background: color-mix(in srgb, CanvasText 5%, transparent);
  font-family: var(--font-mono, monospace);
  font-size: 0.72rem;
  line-height: 1.5;
  white-space: pre-wrap;
  overflow-wrap: anywhere;
}
.ft-pp-fail-group {
  flex: 1 1 100%;
  display: flex;
  flex-direction: column;
  gap: 4px;
  padding: 7px 12px;
  border-radius: 8px;
  border: 1px solid
    color-mix(in srgb, var(--fail-color, #d8636f) 45%, transparent);
  background: color-mix(in srgb, var(--fail-color, #d8636f) 12%, transparent);
}
.ft-pp-fail-reason {
  color: var(--fail-color, #d8636f);
  font-size: 0.82rem;
  font-weight: 700;
}
.ft-pp-fail-names {
  display: flex;
  flex-wrap: wrap;
  gap: 4px;
}
.ft-pp-fail-names .ft-pp-test.is-ko {
  padding: 2px 9px;
}
.ft-pp-test.is-ko {
  padding: 6px 12px;
  border-radius: 8px;
  border: 1px solid
    color-mix(in srgb, var(--fail-color, #d8636f) 45%, transparent);
  background: color-mix(in srgb, var(--fail-color, #d8636f) 12%, transparent);
  color: var(--fail-color, #d8636f);
  overflow-wrap: anywhere;
}

.correction-comment-body {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  margin-top: 10px;
}
.feedback-item {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  padding: 4px 10px;
  border-radius: 10px;
  background: color-mix(in srgb, currentColor 6%, transparent);
  font-size: 0.82rem;
  font-weight: 600;
  line-height: 1.4;
}
/* Evaluation ratings: same red/yellow/green scale as the event feedback cards. */
.correction-comment-body .feedback-item {
  border: 1px solid transparent;
}
.correction-comment-body .feedback-item.is-low {
  border: 1px solid
    color-mix(in srgb, var(--fail-color, #d8636f) 45%, transparent);
  background: color-mix(in srgb, var(--fail-color, #d8636f) 12%, transparent);
  color: var(--fail-color, #d8636f);
}
.correction-comment-body .feedback-item.is-mid {
  border: 1px solid color-mix(in srgb, #e0a800 45%, transparent);
  background: color-mix(in srgb, #e0a800 12%, transparent);
  color: #e0a800;
}
.correction-comment-body .feedback-item.is-high {
  border: 1px solid
    color-mix(in srgb, var(--success-color, #5cb85c) 45%, transparent);
  background: color-mix(in srgb, var(--success-color, #5cb85c) 12%, transparent);
  color: var(--success-color, #5cb85c);
}
.correction-comment-body .feedback-item.is-low .text-success,
.correction-comment-body .feedback-item.is-mid .text-success,
.correction-comment-body .feedback-item.is-high .text-success,
.correction-comment-body .feedback-item.is-low .text-danger,
.correction-comment-body .feedback-item.is-mid .text-danger,
.correction-comment-body .feedback-item.is-high .text-danger,
.correction-comment-body .feedback-item.is-low .iconf-star-9,
.correction-comment-body .feedback-item.is-mid .iconf-star-9,
.correction-comment-body .feedback-item.is-high .iconf-star-9 {
  color: inherit !important;
}

/* Keywords / Skills under the description: the <br>-separated words are turned
   into chips by the skill-chips decorator. */
p.skill-list {
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
  margin: 6px 0 0;
  line-height: 1.5;
}
p.skill-list .ft-pp-skill {
  display: inline-flex;
  align-items: center;
  padding: 3px 10px;
  border-radius: 10px;
  border: 1px solid color-mix(in srgb, CanvasText 16%, transparent);
  background: color-mix(in srgb, CanvasText 6%, transparent);
  font-size: 0.78rem;
  font-weight: 600;
  line-height: 1.5;
  white-space: nowrap;
}

/* Registration statistics under the project ("N attempts / by M students…"):
   one card, hairline-separated rows, the "never subscribed" link as a chip. */
.ft-pp-registrations {
  margin: 16px 0;
  padding: 6px 14px;
  border-radius: 10px;
  border: 1px solid color-mix(in srgb, CanvasText 14%, transparent);
  background: color-mix(in srgb, Canvas 94%, CanvasText 6%);
  font-size: 0.85rem;
  line-height: 1.5;
}
.ft-pp-registrations hr {
  display: none;
}
.ft-pp-registrations p {
  margin: 0;
  padding: 8px 0;
}
.ft-pp-registrations p + p {
  border-top: 1px solid color-mix(in srgb, CanvasText 10%, transparent);
}
.ft-pp-registrations p:empty {
  display: none;
}
/* Leave the icons exactly as Intra draws them (font/SVG); only add the gap
   between each icon and the text that follows it. */
.ft-pp-registrations p > span[class*="icon-"]:empty {
  margin-right: 7px;
}
.ft-pp-registrations p > span[class*="icon-"]:not(:empty)::before {
  margin-right: 7px;
}
.ft-pp-registrations p > span[class*="icon-"] > svg {
  margin-right: 7px;
  vertical-align: middle;
}
.ft-pp-registrations a {
  display: inline-flex;
  align-items: center;
  padding: 3px 10px;
  border-radius: 10px;
  border: 1px solid color-mix(in srgb, var(--theme-color, #00babc) 55%, transparent);
  background: color-mix(in srgb, var(--theme-color, #00babc) 14%, transparent);
  color: var(--theme-color, #00babc) !important;
  font-size: 0.78rem;
  font-weight: 600;
  text-decoration: none;
}
.ft-pp-registrations a:hover {
  background: color-mix(in srgb, var(--theme-color, #00babc) 24%, transparent);
}
`;
