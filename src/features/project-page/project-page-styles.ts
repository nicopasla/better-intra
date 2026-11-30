/**
 * Small layout fixes for Intra's own project page (`projects.intra.42.fr`).
 * The page is server-rendered Bootstrap markup, so a single injected stylesheet
 * is enough and nothing has to be rewritten in JS.
 */

const STYLE_ID = "ft-project-page-styles";

const CSS = `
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

/* Projects list (/projects/list): rows read as cards, filters as chips. */
/* One toolbar row: search on the left, the sort/filter pods to its right. */
.projects-list-container .projects-list--header {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 10px 16px;
}
.projects-list-container .projects-list--header .projects-search-form {
  display: flex;
  flex: 1 1 auto;
  min-width: 12rem;
  gap: 8px;
  margin: 0;
}
.projects-list-container .projects-list--filters--pod {
  display: inline-flex;
  flex: 0 0 auto;
  align-items: center;
  gap: 6px;
  margin-right: 0;
  vertical-align: middle;
}
/* Sort + Filters hug the right edge of the search row. */
.projects-list-container .projects-list--filters--pod:first-of-type {
  margin-left: auto;
}
/* The cursus picker gets its own line under the search/sort row. */
.projects-list-container .projects-list--filters--pod:last-of-type {
  flex: 0 0 100%;
}
.projects-list-container .search-input,
.projects-list-container .sub-btn {
  border-radius: 10px !important;
}
.projects-list-container .projects-search-form .twitter-typeahead {
  flex: 1 1 auto;
  display: block;
}
.projects-list-container .search-input {
  width: 100%;
}
.projects-list-container .projects-search-form .sub-btn {
  flex: 0 0 auto;
}
.projects-list-container .top-legend {
  font-size: 0.7rem;
  font-weight: 600;
  text-transform: uppercase;
  letter-spacing: 0.04em;
  opacity: 0.6;
  white-space: nowrap;
}
.projects-list-container .projects-list--filters--pod .btn-group {
  display: inline-flex;
  align-items: center;
  gap: 4px;
}
.projects-list-container .btn--action {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  min-height: 1.9rem;
  padding: 0 10px;
  border-radius: 10px !important;
  /* Intra's .btn-group adds a white seam between buttons; each chip carries
     its own border instead. */
  border: 1px solid color-mix(in srgb, currentColor 16%, transparent) !important;
  margin: 0 !important;
  background: color-mix(in srgb, currentColor 5%, transparent) !important;
  color: inherit !important;
  font-size: 0.75rem;
  text-decoration: none;
}
/* The sort controls are icon-only: square buttons instead of text chips. */
.projects-list-container .btn--action.sort {
  width: 1.9rem;
  min-width: 1.9rem;
  padding: 0;
}
.projects-list-container .btn--action.sort > span {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  font-size: 14px;
  line-height: 1;
}
.projects-list-container .btn--action:hover {
  background: color-mix(in srgb, currentColor 12%, transparent) !important;
}
.projects-list-container .btn--action.active {
  border-color: transparent;
  background: color-mix(in srgb, currentColor 16%, transparent) !important;
}
/* Fixed columns keep hours, XP, labels and actions aligned down the list. */
.projects-list-container .projects-list--list li.project-item {
  display: grid !important;
  width: 100% !important;
  grid-template-columns: minmax(12rem, 1fr) 7.5rem 5rem 6.5rem 8rem 2rem !important;
  align-items: center;
  gap: 10px;
  padding: 10px 12px;
  margin-bottom: 8px;
  border: 1px solid color-mix(in srgb, currentColor 14%, transparent);
  border-radius: 10px;
  background: color-mix(in srgb, currentColor 3%, transparent);
}
.projects-list-container .projects-list--list li.project-item:hover {
  background: color-mix(in srgb, currentColor 7%, transparent);
}
.projects-list-container .projects-list--list li.project-item > * {
  min-width: 0;
}
/* Pin each cell to its column so a row missing one child cannot shift the
   rest of the line. */
.projects-list-container .projects-list--list .project-item .project-name {
  grid-column: 1 !important;
}
.projects-list-container .projects-list--list .project-item .project-duration {
  grid-column: 2 !important;
}
.projects-list-container .projects-list--list .project-item .project-difficulty {
  grid-column: 3 !important;
}
.projects-list-container .projects-list--list .project-item .project-recomendation {
  grid-column: 4 !important;
}
.projects-list-container .projects-list--list .project-item .project-registration-container {
  grid-column: 5 !important;
}
.projects-list-container .projects-list--list .project-item .project-actions {
  grid-column: 6 !important;
}
.projects-list-container .projects-list--list .project-item .project-actions {
  justify-self: end;
}
@media (max-width: 760px) {
  .projects-list-container .project-item {
    display: flex;
    flex-wrap: wrap;
  }
}
/* Intra renders this slot empty (a whitespace node), so :empty never hits:
   flat-hide it or it leaves a phantom indent before the name. */
.projects-list-container .projects-list--list .project-item .project-status {
  display: none;
}
.projects-list-container .projects-list--list .project-item .project-name {
  flex: 1 1 12rem;
  min-width: 0;
  margin: 0 !important;
  padding: 0 !important;
  font-weight: 600;
}
.projects-list-container .project-item .project-name a {
  color: inherit;
  text-decoration: none;
}
/* Duration and XP are the numbers people scan for: give both a chip. */
.projects-list-container .projects-list--list .project-item .project-duration,
.projects-list-container .projects-list--list .project-item .project-difficulty {
  flex: none;
  display: inline-flex;
  align-items: center;
  padding: 0;
  border-radius: 10px;
  border: 0;
  background: transparent;
  font-size: 0.8rem;
  font-weight: 700;
  line-height: 1.5;
  white-space: nowrap;
}
/* Both values get the same chip box and the same accent. */
.projects-list-container .projects-list--list .project-item .project-duration {
  flex: 0 0 auto !important;
  width: fit-content !important;
  min-width: 0 !important;
  max-width: max-content !important;
  padding: 3px 9px;
  border: 1px solid
    color-mix(in srgb, var(--theme-color, #00babc) 55%, transparent);
  background: color-mix(
    in srgb,
    var(--theme-color, #00babc) 16%,
    transparent
  );
  color: var(--theme-color, #00babc) !important;
}
.projects-list-container .projects-list--list .project-item .project-difficulty {
  flex: 0 0 auto !important;
  width: fit-content !important;
  min-width: 0 !important;
  border: 0;
  background: transparent;
  padding: 0;
}
/* XP in the 42 teal, like the rest of the page's accents. */
.projects-list-container .projects-list--list .project-item .project-difficulty span {
  display: inline-block;
  padding: 3px 9px;
  border-radius: 10px;
  border: 1px solid
    color-mix(in srgb, var(--theme-color, #00babc) 55%, transparent);
  background: color-mix(
    in srgb,
    var(--theme-color, #00babc) 16%,
    transparent
  );
  color: var(--theme-color, #00babc) !important;
  font-size: 0.8rem;
  font-weight: 700;
  line-height: 1.5;
}
.projects-list-container .project-item .label {
  display: inline-block;
  padding: 2px 8px;
  border-radius: 10px;
  font-size: 0.72rem;
  font-weight: 600;
  line-height: 1.6;
}
/* Intra nests a second copy of the registration label: keep the first. */
.projects-list-container .project-registration-container .project-registration-container {
  display: none;
}
.projects-list-container .projects-list--list .project-item .project-actions {
  margin-left: auto;
}
.projects-list-container .projects-list--list .project-item .project-actions .btn {
  border-radius: 10px;
}
.projects-list-container .pagination-wrapper {
  margin-top: 12px;
}
.projects-list-container .pagination a {
  border-radius: 10px !important;
}

/* Feedback list (/users/<login>/feedbacks): one card per evaluation. */
.table-item.scaleteam-list-item {
  padding: 12px 14px !important;
  margin-bottom: 10px !important;
  border: 1px solid color-mix(in srgb, currentColor 14%, transparent) !important;
  border-radius: 10px !important;
  background: color-mix(in srgb, currentColor 3%, transparent);
}
.table-item.scaleteam-list-item .header {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 6px;
  line-height: 1.5;
}
.table-item.scaleteam-list-item .header > .pull-right {
  display: inline-flex;
  flex: 0 0 auto;
  flex-wrap: nowrap;
  align-items: center;
  gap: 8px;
  margin-left: auto;
  float: none !important;
  white-space: nowrap;
}
/* Project name next to the rating: same chip, neutral tone. */
.table-item.scaleteam-list-item .header > .pull-right > b {
  flex: none;
  white-space: nowrap;
  padding: 4px 10px;
  border-radius: 10px;
  background: color-mix(in srgb, currentColor 8%, transparent);
  font-size: 0.9rem;
  font-weight: 600;
}
.table-item.scaleteam-list-item code.rating {
  flex: none;
  white-space: nowrap;
  padding: 4px 10px;
  border-radius: 10px;
  background: color-mix(in srgb, currentColor 10%, transparent);
  font-size: 0.9rem;
  font-weight: 600;
  text-transform: capitalize;
}
/* Scale ratings: green when the evaluator flagged it positive, red otherwise. */
.table-item.scaleteam-list-item code.rating[data-positive] {
  background: color-mix(
    in srgb,
    var(--success-color, #5cb85c) 18%,
    transparent
  );
  color: var(--success-color, #5cb85c);
}
.table-item.scaleteam-list-item code.rating:not([data-positive]) {
  background: color-mix(in srgb, var(--fail-color, #d8636f) 18%, transparent);
  color: var(--fail-color, #d8636f);
}
.ft-pp-star {
  margin-right: 4px;
  font-size: 0.9em;
}
/* Show button: same size as the project and rating chips beside it. */
.table-item.scaleteam-list-item .header > .pull-right > .btn-xs {
  flex: none;
  padding: 4px 10px;
  border-radius: 10px;
  font-size: 0.9rem;
  font-weight: 600;
  line-height: 1.5;
  display: inline-flex;
  align-items: center;
  white-space: nowrap;
}
.table-item.scaleteam-list-item .final-mark {
  display: flex;
  align-items: flex-start;
  gap: 12px;
  margin-top: 10px;
  padding-top: 10px;
  border-top: 1px solid color-mix(in srgb, currentColor 12%, transparent);
}
.table-item.scaleteam-list-item .final-mark .rating {
  flex: none;
  min-width: 3.75rem;
  padding: 6px 8px;
  border-radius: 10px;
  background: color-mix(in srgb, currentColor 8%, transparent);
  text-align: center;
  font-size: 0.95rem;
  font-weight: 700;
  line-height: 1.2;
}
.table-item.scaleteam-list-item .final-mark .comment {
  flex: 1;
  min-width: 0;
  font-size: 0.85rem;
  line-height: 1.55;
  opacity: 0.85;
}
/* The written feedback block under the final mark: same rhythm, so 100 % and
   5 / 5 do not sit on top of each other. */
.table-item.scaleteam-list-item .feedback {
  display: flex;
  align-items: flex-start;
  gap: 12px;
  margin-top: 10px;
  padding-top: 10px;
  border-top: 1px solid color-mix(in srgb, currentColor 12%, transparent);
}
.table-item.scaleteam-list-item .feedback .rating {
  flex: none;
  min-width: 3.75rem;
  padding: 6px 8px;
  border-radius: 10px;
  background: color-mix(in srgb, currentColor 8%, transparent);
  text-align: center;
  font-size: 0.95rem;
  font-weight: 700;
  line-height: 1.2;
}
.table-item.scaleteam-list-item .feedback .comment {
  flex: 1;
  min-width: 0;
  font-size: 0.85rem;
  line-height: 1.55;
  opacity: 0.85;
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
`;

const FACT_CLASS = "ft-pp-fact";

/**
 * Turns "Solo – about 120 hours – 2646 XP" into three chips. Intra ships that
 * summary as one text node, so the split has to happen in the DOM.
 */
function decorateSummaryFacts(): void {
  for (const item of document.querySelectorAll<HTMLElement>(
    ".project-summary-item",
  )) {
    if (item.querySelector(`.${FACT_CLASS}`)) continue;
    // Leave actions (links, forms) and anything interactive alone.
    if (item.querySelector("a, button, form, input, textarea, select")) {
      continue;
    }
    const text = (item.textContent ?? "").replace(/\s+/g, " ").trim();
    if (!/XP/i.test(text) || !/hours/i.test(text)) continue;
    const parts = text
      .split(/\s*[–—-]\s*/)
      .map((part) => part.trim())
      .filter(Boolean);
    if (parts.length < 2) continue;

    const frag = document.createDocumentFragment();
    for (const part of parts) {
      const chip = document.createElement("span");
      chip.className = FACT_CLASS;
      chip.textContent = part;
      frag.appendChild(chip);
    }
    item.replaceChildren(frag);
  }
}

/** "outstanding" ratings get a star inside the badge. */
function decorateOutstandingRatings(): void {
  for (const rating of document.querySelectorAll<HTMLElement>(
    ".scaleteam-list-item code.rating",
  )) {
    if (rating.dataset.ftStar === "1") continue;
    const text = (rating.textContent ?? "").trim().toLowerCase();
    if (!text.startsWith("outstanding")) continue;
    rating.dataset.ftStar = "1";
    const star = document.createElement("span");
    star.className = "ft-pp-star";
    star.setAttribute("aria-hidden", "true");
    star.textContent = "\u2b50";
    rating.prepend(star);
  }
}

let watching = false;

/** Injects the project-page tweaks once per page. */
export function initProjectPageStyles(): void {
  if (document.getElementById(STYLE_ID)) return;
  const style = document.createElement("style");
  style.id = STYLE_ID;
  style.textContent = CSS;
  (document.head || document.documentElement).appendChild(style);

  decorateSummaryFacts();
  decorateOutstandingRatings();
  if (watching || !document.body) return;
  watching = true;
  // Intra re-renders the summary on some navigations: redo the chips.
  let scheduled = false;
  new MutationObserver(() => {
    if (scheduled) return;
    scheduled = true;
    requestAnimationFrame(() => {
      scheduled = false;
      decorateSummaryFacts();
      decorateOutstandingRatings();
    });
  }).observe(document.body, { childList: true, subtree: true });
}
