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

let watching = false;

/** Injects the project-page tweaks once per page. */
export function initProjectPageStyles(): void {
  if (document.getElementById(STYLE_ID)) return;
  const style = document.createElement("style");
  style.id = STYLE_ID;
  style.textContent = CSS;
  (document.head || document.documentElement).appendChild(style);

  decorateSummaryFacts();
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
    });
  }).observe(document.body, { childList: true, subtree: true });
}
