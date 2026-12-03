/**
 * Profile → events marks (profile.intra.42.fr/events/marks): the page reuses
 * the generic `table-list` rows, which ship unstyled. Turn them into cards.
 */

const STYLE_ID = "ft-event-marks-styles";

const CSS = `
/* Event's marks heading. */
h2 {
  margin: 0 0 16px;
  font-size: 1.5rem;
  font-weight: 700;
  line-height: 1.25;
  letter-spacing: -0.01em;
  color: CanvasText;
}

/* Card list instead of a raw table. */
.table-list {
  display: flex;
  flex-direction: column;
  gap: 10px;
  margin: 0;
  padding: 0;
  list-style: none;
}
.table-list .table-item,
.topic-item {
  padding: 8px 12px !important;
  margin: 0 !important;
  align-items: center;
  gap: 8px;
  border: 1px solid color-mix(in srgb, CanvasText 14%, transparent) !important;
  border-radius: 10px !important;
  background: color-mix(in srgb, Canvas 94%, CanvasText 6%);
}
.table-list .table-item:hover,
.topic-item:hover {
  background: color-mix(in srgb, Canvas 90%, CanvasText 10%);
}
/* Two columns: title on the left, mark row on the right, note full width. */
.topic-item {
  display: grid !important;
  grid-template-columns: minmax(0, 1fr) auto;
  align-items: center;
  column-gap: 12px;
  row-gap: 4px;
  min-height: 3.4rem;
}
.topic-item header {
  display: flex;
  flex-wrap: wrap;
  align-items: baseline;
  gap: 8px;
  grid-column: 1;
  grid-row: 1;
  min-width: 0;
  margin: 0 !important;
  line-height: 1.35;
}
.topic-item header b {
  font-size: 0.95rem;
  font-weight: 600;
}
.topic-item .event-button {
  color: inherit;
  text-decoration: none;
}
.topic-item .event-button:hover {
  text-decoration: underline;
}
.topic-item .ft-topic-note {
  margin: 0 0 0 auto !important;
  font-size: 0.85rem;
  font-weight: 400;
  line-height: 1.4;
  opacity: 0.65;
  white-space: nowrap;
}

/* Mark row on the right: comment count, stars and the note. */
.topic-item > div.d-flex {
  grid-column: 2;
  grid-row: 1;
  flex: 0 0 auto;
  gap: 8px;
  align-items: center;
  opacity: 1;
}
.topic-item a.btn.btn-info {
  flex: none;
  padding: 3px 12px !important;
  border: 1px solid
    color-mix(in srgb, var(--theme-color, #00babc) 45%, transparent) !important;
  border-radius: 8px !important;
  background: color-mix(
    in srgb,
    var(--theme-color, #00babc) 14%,
    transparent
  ) !important;
  color: var(--theme-color, #00babc) !important;
  font-size: 0.75rem !important;
  font-weight: 600;
  line-height: 1.4;
  text-decoration: none;
}
.topic-item a.btn.btn-info:hover {
  background: color-mix(
    in srgb,
    var(--theme-color, #00babc) 24%,
    transparent
  ) !important;
}
.topic-item .iconf-star-9 {
  color: var(--success-color, #5cb85c) !important;
  font-size: 0.82rem;
}
.topic-item .icon-bubble-comment-1 {
  opacity: 0.6;
}
.topic-item .text-success {
  color: var(--success-color, #5cb85c) !important;
  font-size: 0.82rem;
  font-weight: 700;
  white-space: nowrap;
}
/* Side "show" control: a small chip, vertically centred. */
.topic-item > .btn,
.topic-item > button,
.topic-item > a.btn,
.topic-item > .label {
  flex: 0 0 auto;
  align-self: center;
  min-height: 0 !important;
  padding: 3px 10px !important;
  border-radius: 8px !important;
  border: 1px solid color-mix(in srgb, CanvasText 16%, transparent);
  background: color-mix(in srgb, CanvasText 6%, transparent) !important;
  color: inherit !important;
  font-size: 0.75rem !important;
  font-weight: 600;
  line-height: 1.3;
  text-decoration: none;
}
.topic-item > .btn:hover,
.topic-item > button:hover,
.topic-item > a.btn:hover {
  background: color-mix(in srgb, CanvasText 12%, transparent) !important;
}
.table-list .table-item .header {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 8px;
  line-height: 1.5;
}
.table-list .table-item .header > .pull-right {
  display: inline-flex;
  flex: 0 0 auto;
  align-items: center;
  gap: 8px;
  margin-left: auto;
  float: none !important;
  white-space: nowrap;
}
.table-list .table-item .header > .pull-right > b,
.table-list .table-item .header code,
.table-list .table-item .header .label {
  flex: none;
  padding: 4px 10px;
  border-radius: 10px;
  background: color-mix(in srgb, currentColor 9%, transparent);
  font-size: 0.9rem;
  font-weight: 600;
  white-space: nowrap;
}
.table-list .table-item .content,
.table-list .table-item .description {
  margin-top: 6px;
  font-size: 0.86rem;
  line-height: 1.55;
  opacity: 0.85;
}
.table-list .table-item a {
  color: inherit;
  text-decoration: none;
}
.table-list .table-item a:hover {
  text-decoration: underline;
}

/* Pagination: same centred chips as the projects pages. */
.pagination {
  display: flex;
  flex-wrap: wrap;
  justify-content: center;
  gap: 6px;
  width: 100%;
  margin: 14px 0;
}
.pagination > li {
  display: inline-flex;
  flex: 0 0 auto;
  min-width: 2rem;
  margin: 0;
}
.pagination > li > a,
.pagination > li > span {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  min-width: 2rem;
  height: 2rem;
  margin: 0 !important;
  padding: 0 10px;
  border: 1px solid color-mix(in srgb, currentColor 14%, transparent);
  border-radius: 10px !important;
  background: color-mix(in srgb, currentColor 4%, transparent);
  color: inherit;
  font-size: 0.8rem;
  font-weight: 600;
  text-decoration: none;
}
.pagination > li > a:hover,
.pagination > li > span:hover {
  background: color-mix(in srgb, currentColor 10%, transparent);
}
.pagination > li.active > a,
.pagination > li.active > span {
  border-color: transparent;
  background: var(--theme-color, #00babc);
  color: #fff;
}
.pagination > li.disabled > a,
.pagination > li.disabled > span {
  opacity: 0.4;
  pointer-events: none;
}

@media (max-width: 640px) {
  .table-list .table-item,
.topic-item {
    padding: 10px 12px !important;
  }
  .table-list .table-item .header > .pull-right {
    margin-left: 0;
  }
}
`;

const isMarksPage = (): boolean =>
  location.pathname.replace(/\/+$/, "") === "/events/marks" ||
  document.querySelector("h2")?.textContent?.trim().toLowerCase() ===
    "event's marks";

/** Wrap the bare "No feedback yet." text so it can span the full card. */
function wrapNotes(): void {
  for (const item of document.querySelectorAll<HTMLElement>(".topic-item")) {
    const header = item.querySelector("header");
    for (const node of [...item.childNodes]) {
      if (node.nodeType !== Node.TEXT_NODE) continue;
      const text = node.textContent?.trim();
      if (!text) continue;
      const note = document.createElement("span");
      note.className = "ft-topic-note";
      note.textContent = text;
      if (header) {
        header.appendChild(note);
        node.remove();
      } else {
        node.replaceWith(note);
      }
    }
  }
}

export function initEventMarksStyles(): void {
  if (document.getElementById(STYLE_ID)) return;
  if (!isMarksPage()) return;
  const style = document.createElement("style");
  style.id = STYLE_ID;
  style.textContent = CSS;
  (document.head ?? document.documentElement).appendChild(style);
  wrapNotes();
}
