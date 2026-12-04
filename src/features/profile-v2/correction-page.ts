/**
 * profile.intra.42.fr v2 → "correction point historics" (`/users/:login/
 * correction_point_historics`): a leftover Rails page with raw Bootstrap
 * tables and an unthemed Highcharts panel. Give it the card language used by
 * the rest of the extension.
 */

const STYLE_ID = "ft-v2-correction-styles";

const isCorrectionPage = (): boolean =>
  location.hostname.endsWith("intra.42.fr") &&
  /\/users\/[^/]+\/correction_point_historics/.test(location.pathname);

const CSS = `
/* Page rhythm. */
h1,
.h1 {
  margin: 0 0 14px;
  color: CanvasText;
  font-size: 1.5rem;
  font-weight: 700;
  line-height: 1.25;
  letter-spacing: -0.01em;
}
h2,
.h2 {
  margin: 18px 0 10px;
  color: CanvasText;
  font-size: 1.15rem;
  font-weight: 700;
  line-height: 1.3;
}
h3,
.h3 {
  margin: 14px 0 8px;
  color: CanvasText;
  font-size: 1rem;
  font-weight: 600;
}
p {
  color: CanvasText;
  font-size: 0.9rem;
  line-height: 1.6;
}
a {
  color: var(--theme-color, #00babc);
}

/* Charts sit in a card instead of a white slab. */
.highcharts-container {
  border: 1px solid color-mix(in srgb, CanvasText 14%, transparent);
  border-radius: 14px;
  background: color-mix(in srgb, Canvas 96%, CanvasText 4%);
  overflow: hidden;
}

/* Bootstrap tables → quiet rows. */
table.table {
  width: 100%;
  margin: 0 0 16px;
  border-collapse: separate;
  border-spacing: 0;
  border: 1px solid color-mix(in srgb, CanvasText 14%, transparent);
  border-radius: 14px;
  overflow: hidden;
  color: CanvasText;
  font-size: 0.88rem;
}
table.table > thead > tr > th {
  padding: 9px 12px !important;
  border: 0 !important;
  border-bottom: 1px solid color-mix(in srgb, CanvasText 12%, transparent) !important;
  background: color-mix(in srgb, CanvasText 5%, transparent);
  color: CanvasText;
  font-size: 0.72rem;
  font-weight: 700;
  letter-spacing: 0.06em;
  text-align: left;
  text-transform: uppercase;
  opacity: 0.8;
}
table.table > tbody > tr > td {
  padding: 9px 12px !important;
  border: 0 !important;
  border-bottom: 1px solid color-mix(in srgb, CanvasText 8%, transparent) !important;
  line-height: 1.5;
  vertical-align: middle;
}
table.table > tbody > tr:last-child > td {
  border-bottom: 0 !important;
}
table.table > tbody > tr:hover > td {
  background: color-mix(in srgb, CanvasText 4%, transparent);
}

/* Correction entries: one card per title + content pair. */
.ft-cp-item {
  display: flex;
  flex-direction: column;
  gap: 6px;
  margin: 0 0 10px;
  padding: 12px 14px;
  border: 1px solid color-mix(in srgb, CanvasText 14%, transparent);
  border-radius: 12px;
  background: color-mix(in srgb, Canvas 96%, CanvasText 4%);
}
.ft-cp-item .title {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 10px;
  margin: 0;
  padding: 0;
}
.ft-cp-item .title code {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  min-width: 3.2rem;
  padding: 4px 12px;
  border: 1px solid color-mix(in srgb, var(--fail-color, #d8636f) 45%, transparent);
  border-radius: 9px;
  background: color-mix(in srgb, var(--fail-color, #d8636f) 14%, transparent);
  color: var(--fail-color, #d8636f);
  font-size: 0.98rem;
  font-weight: 800;
  font-variant-numeric: tabular-nums;
  line-height: 1.5;
}
.ft-cp-item .title code[data-positive] {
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
  color: var(--success-color, #5cb85c);
}
.ft-cp-item .title .reason {
  color: CanvasText;
  font-size: 0.9rem;
  font-weight: 600;
  line-height: 1.4;
}
.ft-cp-item .content {
  margin: 0;
  color: CanvasText;
  font-size: 0.83rem;
  line-height: 1.6;
  opacity: 0.8;
}
.ft-cp-item .content a {
  color: var(--theme-color, #00babc);
  text-decoration: none;
}
.ft-cp-item .content a:hover {
  text-decoration: underline;
}

/* Change log list on the same page. */
.changelogs-list {
  display: flex;
  flex-direction: column;
  gap: 14px;
  /* Keep the first date heading clear of the chart above. */
  margin: 18px 0 0;
  padding: 0;
  list-style: none;
}
/* Entries are grouped under a small date rule instead of a big date card. */
.ft-date-group-title {
  display: flex;
  align-items: center;
  gap: 10px;
  margin: 0 0 4px;
  color: CanvasText;
  font-size: 1.05rem;
  font-weight: 700;
  letter-spacing: 0.04em;
  line-height: 1.4;
  font-variant-numeric: tabular-nums;
  text-transform: uppercase;
  opacity: 0.8;
}
.ft-date-group-title::after {
  content: "";
  flex: 1 1 auto;
  height: 1px;
  background: currentColor;
  opacity: 0.35;
}
.changelog-item {
  display: block;
  margin: 0 !important;
  padding: 8px 0 !important;
  border: 0 !important;
  border-bottom: 1px solid
    color-mix(in srgb, CanvasText 8%, transparent) !important;
  border-radius: 0 !important;
  background: none !important;
}
.changelog-item:last-child {
  border-bottom: 0 !important;
}
.changelog-left {
  display: none !important;
}
.changelog-main {
  flex: 1 1 auto;
  min-width: 0;
  color: CanvasText;
  font-size: 0.86rem;
  line-height: 1.6;
}
.changelog-main b,
.changelog-main strong {
  font-weight: 600;
}
.changelog-main a {
  color: var(--theme-color, #00babc);
  text-decoration: none;
}
.changelog-main a:hover {
  text-decoration: underline;
}
.changelog-item small,
.changelog-item .date {
  color: CanvasText;
  font-size: 0.74rem;
  opacity: 0.6;
}

/* Pagination: same centred chips as the projects / marks pages. */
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

/* Buttons and forms in the same chip language. */
.btn {
  padding: 6px 14px !important;
  border: 1px solid color-mix(in srgb, CanvasText 16%, transparent) !important;
  border-radius: 10px !important;
  background: transparent !important;
  color: CanvasText !important;
  font-size: 0.84rem;
  font-weight: 600;
  line-height: 1.4 !important;
}
.btn:hover,
.btn:focus {
  background: color-mix(in srgb, CanvasText 10%, transparent) !important;
}
.btn-primary,
.btn.btn-primary {
  border-color: transparent !important;
  background: var(--theme-color, #00babc) !important;
  color: #fff !important;
}
.form-control,
input[type="text"],
input[type="number"],
select {
  min-height: 2.4rem;
  padding: 6px 10px;
  border: 1px solid color-mix(in srgb, CanvasText 16%, transparent);
  border-radius: 10px;
  background: color-mix(in srgb, CanvasText 4%, transparent);
  color: CanvasText;
  font-size: 0.88rem;
}
.form-control:focus,
input:focus,
select:focus {
  outline: none;
  border-color: color-mix(in srgb, var(--theme-color, #00babc) 60%, transparent);
  box-shadow: 0 0 0 3px
    color-mix(in srgb, var(--theme-color, #00babc) 16%, transparent);
}
`;

/** Wrap each "title + content" pair into a card and drop empty spacers. */
function groupCorrectionEntries(): void {
  for (const title of document.querySelectorAll<HTMLParagraphElement>(
    "p.title",
  )) {
    if (title.closest(".ft-cp-item")) continue;
    // Capture the pair before moving anything: once the title is inside the
    // card it no longer has a next sibling in the page.
    const content = title.nextElementSibling;
    const card = document.createElement("div");
    card.className = "ft-cp-item";
    title.before(card);
    card.appendChild(title);
    if (
      content instanceof HTMLParagraphElement &&
      content.classList.contains("content")
    ) {
      card.appendChild(content);
    }
    // The old list separates entries with empty paragraphs.
    let spacer = card.nextElementSibling;
    while (spacer instanceof HTMLParagraphElement && !spacer.textContent?.trim()) {
      const next = spacer.nextElementSibling;
      spacer.remove();
      spacer = next;
    }
  }
}

const MONTHS = [
  "January",
  "February",
  "March",
  "April",
  "May",
  "June",
  "July",
  "August",
  "September",
  "October",
  "November",
  "December",
];

const DATE_RE =
  /\b(January|February|March|April|May|June|July|August|September|October|November|December)\s+(\d{1,2}),\s*(\d{4})(?:,?\s+(\d{1,2}:\d{2}))?/g;

/** "December 04, 2026 17:30" → "04/12/2026 17:30". */
function formatDates(root: HTMLElement): void {
  const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
  const nodes: Text[] = [];
  while (walker.nextNode()) nodes.push(walker.currentNode as Text);
  for (const node of nodes) {
    let text = node.textContent ?? "";
    if (/[A-Z][a-z]+\s+\d{1,2},\s*\d{4}/.test(text)) {
      text = text.replace(
        DATE_RE,
        (_match, month: string, day: string, year: string, time?: string) => {
          const mm = String(MONTHS.indexOf(month) + 1).padStart(2, "0");
          const dd = day.padStart(2, "0");
          return `${dd}/${mm}/${year}${time ? ` at ${time}` : ""}`;
        },
      );
    }
    // Short form used in the side column: 04 Dec 2026 / Dec 04, 2026.
    if (/\b\d{1,2}\s+[A-Z][a-z]{2}\s+\d{4}\b/.test(text)) {
      text = text.replace(
        /\b(\d{1,2})\s+(Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec)[a-z]*\s+(\d{4})\b/g,
        (_match, day: string, month: string, year: string) =>
          `${day.padStart(2, "0")}/${String(MONTHS.findIndex((m) => m.startsWith(month)) + 1).padStart(2, "0")}/${year}`,
      );
    }
    // Side column dates come straight from the data attribute: 2026-12-04.
    if (/\b\d{4}-\d{2}-\d{2}\b/.test(text)) {
      text = text.replace(
        /\b(\d{4})-(\d{2})-(\d{2})(?:[ T](\d{2}:\d{2}))?/g,
        (
          _match,
          year: string,
          month: string,
          day: string,
          time?: string,
        ) => `${day}/${month}/${year}${time ? ` at ${time}` : ""}`,
      );
    }
    if (text !== node.textContent) node.textContent = text;
  }
}

/** Group consecutive changelog entries under a small date heading. */
function groupChangelogByDate(): void {
  const list = document.querySelector<HTMLElement>(".changelogs-list");
  if (!list || list.querySelector(".ft-date-group-title")) return;
  const items = [
    ...list.querySelectorAll<HTMLElement>(":scope > .changelog-item"),
  ];
  if (!items.length) return;

  let section: HTMLElement | null = null;
  let currentDate = "";
  for (const item of items) {
    const date =
      item.querySelector(".changelog-left")?.textContent?.trim() || "Undated";
    if (!section || date !== currentDate) {
      currentDate = date;
      section = document.createElement("section");
      section.className = "ft-date-group";
      const title = document.createElement("div");
      title.className = "ft-date-group-title";
      title.textContent = date;
      section.appendChild(title);
      list.appendChild(section);
    }
    section.appendChild(item);
  }
}

/** Injects the page restyle once per document. */
export function initCorrectionPageStyles(): boolean {
  if (!isCorrectionPage()) return false;
  if (!document.getElementById(STYLE_ID)) {
    const style = document.createElement("style");
    style.id = STYLE_ID;
    style.textContent = CSS;
    (document.head ?? document.documentElement).appendChild(style);
  }
  groupCorrectionEntries();
  for (const card of document.querySelectorAll<HTMLElement>(
    ".ft-cp-item, .changelog-item",
  )) {
    formatDates(card);
  }
  groupChangelogByDate();
  return true;
}
