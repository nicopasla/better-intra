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

/* Project header: owner link, project name and the settings gear on one row. */
.project-header {
  margin: 0 0 18px;
}
.project-header h3 {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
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
/* "USER's" is the owner: keep it small and muted, the project name carries. */
.project-header h3 > a:first-child {
  font-size: 0.9rem;
  font-weight: 600;
  opacity: 0.6;
}
.project-header h3 > a:first-child:hover {
  opacity: 1;
}
.project-header .grey {
  display: none;
}
/* Settings gear: same chip language as the other action buttons. */
.project-header .project-dropdown {
  margin-left: auto;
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
